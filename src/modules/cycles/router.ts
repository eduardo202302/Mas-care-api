import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { puede } from '../../domain/permissions.js';
import { ApiError } from '../../infra/errors.js';
import { canAccessBranch, findAccessiblePatient } from '../../infra/patient-access.js';
import { requiredBranchScope } from '../../infra/branch-scope.js';
import { withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds } from '../../lib/search.js';
import { resolveTenant } from '../../infra/tenant.js';
import { validateBody, validateParams, validateQuery } from '../../infra/validate.js';
import { record } from '../audit/record.js';
import { cycleParams } from '../../schemas/delivery.js';
import { cycleBatchInput, cycleCloseExternalInput, cycleCreateInput, cycleEditInput, cyclePendingDoseInput, cycleExpectedOnInput, cycleFollowUpInput, cycleHistoryQuery, cycleListQuery, cycleMoveInput, eligibleTreatmentsQuery } from '../../schemas/board.js';
import { validateCycleMove } from '../../domain/cycleTransitions.js';
import { branchScope, dateOnly, loadCycleCard, settingsFor, tableData, todayOnly } from '../board/service.js';
import { historyData } from './history.js';
import { resolveInsertion } from '../board/positions.js';
import { columnOf } from '../pipelines/router.js';
import { initialStageId } from '../pipelines/initialStage.js';
import { assertNotCancelled, isInCancelledStage, stageNameFor } from '../pipelines/cancelledStage.js';
import { calculateCoverageEndOn, coverageReachesEndDate } from '../../domain/coverage.js';
import { applyPendingDoseSchedule, assertPrescriptionValid, deliverCore, effectiveDoseRate, settleUnloggedConsumption, syncCoverageFromInventory } from '../treatments/router.js';
import { canFollowUp, isClosingState, missingFields, type FollowUpState } from '../../domain/cycleFollowUp.js';
import { nextCreatedOrder, deriveFollowUpState, followUpPayload, loadPickupHours, recordIfChanged, recordStatusEvent } from './followUp.js';
import { pickupProblem } from '../../domain/pickupHours.js';
import { doseScheduleCreateInput } from '../../schemas/dose.js';
import { settleCycleTasks } from '../tasks/cycleTasks.js';

export const cyclesRouter = Router();
cyclesRouter.use(resolveTenant);

const requirePermission = (role: Parameters<typeof puede>[0], action: Parameters<typeof puede>[1]) => {
  if (!puede(role, action)) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
};

async function findCycle(tx: Prisma.TransactionClient, tenant: NonNullable<Express.Request['tenant']>, id: string) {
  const cycle = await tx.refillCycle.findFirst({
    where: { id },
    include: { treatment: { select: { id: true, patientId: true, status: true } } },
  });
  if (!cycle) return null;
  if (!await canAccessBranch(tx, tenant, cycle.branchId)) return null;
  return cycle;
}

cyclesRouter.get('/', validateQuery(cycleListQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:read');
  const query = res.locals.validatedQuery as z.infer<typeof cycleListQuery>;
  res.json(await tableData(tenant, query));
});

cyclesRouter.get('/history', validateQuery(cycleHistoryQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:read');
  const query = res.locals.validatedQuery as z.infer<typeof cycleHistoryQuery>;
  res.json(await historyData(tenant, query));
});

const courierQuery = z.object({
  /** prepared: Preparados que van con el mensajero · dispatched: lo que el mensajero ya se llevó. */
  mode: z.enum(['prepared', 'dispatched']),
  branch_id: z.string().min(1).optional(),
}).strict();

/** Lista del mensajero: los Preparados en el orden del día, o lo que ya se llevó para marcarlo entregado. */
cyclesRouter.get('/courier', validateQuery(courierQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:read');
  const query = res.locals.validatedQuery as z.infer<typeof courierQuery>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    const stages = await tx.pipelineStage.findMany({
      where: { pipeline: { key: 'refill_cycles' }, systemStatus: 'prepared' },
      select: { id: true, name: true },
    });
    const stageIds = (name: string) => stages.filter((stage) => stage.name.trim().toLowerCase() === name).map((stage) => stage.id);
    const courierStageIds = stageIds('entregado a mensajero');
    const pickupStageIds = stageIds('retiro paciente');
    const stageWhere: Prisma.RefillCycleWhereInput = query.mode === 'dispatched'
      ? { stageId: { in: courierStageIds } }
      : { OR: [{ stageId: null }, { stageId: { notIn: [...courierStageIds, ...pickupStageIds] } }] };
    const cycles = await tx.refillCycle.findMany({
      where: {
        AND: [
          await branchScope(tx, tenant),
          { status: 'prepared', closedAt: null },
          stageWhere,
          query.branch_id ? { branchId: query.branch_id } : {},
        ],
      },
      orderBy: [
        { createdOn: { sort: 'asc', nulls: 'last' } },
        { createdOrder: { sort: 'asc', nulls: 'last' } },
        { expectedOn: 'asc' },
        { id: 'asc' },
      ],
      take: 200,
      include: {
        branch: { select: { name: true } },
        treatment: {
          select: {
            name: true,
            patient: { select: { id: true, fullName: true, phone: true, addressDetails: true, deliveryType: true, courierUser: { select: { name: true } } } },
            medication: { select: { brandName: true, genericName: true, activeIngredient: true } },
          },
        },
      },
    });
    const events = cycles.length
      ? await tx.cycleStatusEvent.findMany({
        where: { cycleId: { in: cycles.map((cycle) => cycle.id) }, deliveryType: { not: null } },
        orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
        select: { cycleId: true, deliveryType: true },
      })
      : [];
    const carried = new Map<string, string>();
    for (const event of events) if (event.deliveryType && !carried.has(event.cycleId)) carried.set(event.cycleId, event.deliveryType);
    const couriers = new Map<string, string>();
    if (query.mode === 'dispatched' && cycles.length) {
      const dispatches = await tx.cycleStatusEvent.findMany({
        where: { cycleId: { in: cycles.map((cycle) => cycle.id) }, toState: 'entregado_mensajero', deliveredBy: { not: null } },
        orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
        select: { cycleId: true, deliveredBy: true },
      });
      for (const event of dispatches) if (event.deliveredBy && !couriers.has(event.cycleId)) couriers.set(event.cycleId, event.deliveredBy);
    }
    const addressOf = (details: unknown) => {
      const value = (details ?? {}) as Record<string, unknown>;
      return ['address', 'sector', 'city'].map((key) => (typeof value[key] === 'string' ? (value[key] as string).trim() : '')).filter(Boolean).join(', ');
    };
    return cycles
      .map((cycle) => {
        const patient = cycle.treatment.patient;
        const medication = cycle.treatment.medication;
        return {
          cycle_id: cycle.id,
          numeric_id: cycle.numericId.toString(),
          version: cycle.version,
          created_on: cycle.createdOn ? cycle.createdOn.toISOString().slice(0, 10) : null,
          created_order: cycle.createdOrder,
          branch_name: cycle.branch.name,
          patient: { id: patient.id, name: patient.fullName, phone: patient.phone, address: addressOf(patient.addressDetails) },
          medication: cycle.treatment.name || medication.brandName || medication.genericName || medication.activeIngredient || '',
          quantity: Number(cycle.expectedQuantity),
          delivery_type: carried.get(cycle.id) ?? patient.deliveryType ?? null,
          courier: couriers.get(cycle.id) ?? null,
          assigned_courier: patient.courierUser?.name ?? null,
        };
      })
      // Lo que el cliente retira no va con el mensajero.
      .filter((row) => query.mode === 'dispatched' || row.delivery_type !== 'cliente');
  });
  res.json({ data });
});

cyclesRouter.post('/:id/mark-prepared', validateParams(cycleParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await findCycle(tx, tenant, id);
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (cycle.closedAt) throw new ApiError(409, 'INVALID_STATUS', 'Closed cycles cannot be marked as prepared');
    if (cycle.treatment.status !== 'active') throw new ApiError(409, 'INVALID_STATUS', 'Treatment is not active');
    await assertNotCancelled(tx, cycle);
    const updated = await tx.refillCycle.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: { status: 'prepared', version: { increment: 1 } },
    });
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: cycle.treatment.patientId,
        treatmentId: cycle.treatment.id,
        cycleId: cycle.id,
        type: 'treatment_updated',
        body: 'Ciclo marcado como preparado',
        metadata: { cycle_status: 'prepared' },
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.mark_prepared', subjectId: id });
    return updated;
  });
  res.json(result);
});

/**
 * Cierra el ciclo cuando el medicamento se compró fuera de la farmacia (Compra
 * Externa): registra la compra, cierra el ciclo como entregado y extiende la
 * cobertura del tratamiento.
 */
cyclesRouter.post('/:id/close-external', validateParams(cycleParams), validateBody(cycleCloseExternalInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cycleCloseExternalInput>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await tx.refillCycle.findFirst({
      where: { AND: [{ id }, await branchScope(tx, tenant)] },
      include: { treatment: true },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (cycle.closedAt) throw new ApiError(409, 'CYCLE_CLOSED', 'El ciclo ya está cerrado');
    await assertNotCancelled(tx, cycle);
    const fromState = await deriveFollowUpState(tx, cycle);
    const closed = await closeExternalCore(tx, tenant, cycle, input);
    await recordStatusEvent(tx, tenant, {
      cycleId: cycle.id,
      treatmentId: cycle.treatmentId,
      fromState,
      toState: 'compra_externa',
      pharmacy: input.place ?? null,
      purchasedOn: dateOnly(input.purchased_on),
      quantity: input.quantity,
      note: input.notes ?? null,
    });
    return closed;
  });
  res.status(201).json(result);
});

type CloseExternalCycle = Prisma.RefillCycleGetPayload<{ include: { treatment: true } }>;

async function closeExternalCore(
  tx: Prisma.TransactionClient,
  tenant: NonNullable<Express.Request['tenant']>,
  cycle: CloseExternalCycle,
  input: z.infer<typeof cycleCloseExternalInput>,
) {
    const purchasedOn = dateOnly(input.purchased_on);
    await settleUnloggedConsumption(tx, tenant, cycle.treatment);

    const purchase = await tx.externalPurchase.create({
      data: {
        organizationId: tenant.organizationId,
        treatmentId: cycle.treatmentId,
        quantity: input.quantity,
        presentation: null,
        purchasedOn,
        place: input.place ?? null,
        notes: input.notes ?? null,
        recordedBy: tenant.userId,
      } as Prisma.ExternalPurchaseUncheckedCreateInput,
    });
    await tx.inventoryEntry.create({
      data: {
        organizationId: tenant.organizationId,
        treatmentId: cycle.treatmentId,
        type: 'external_purchase',
        quantityDelta: input.quantity,
        externalPurchaseId: purchase.id,
        recordedBy: tenant.userId,
      } as Prisma.InventoryEntryUncheckedCreateInput,
    });

    // Un cambio de dosis pedido desde la reposición se aplica recién al entregarla.
    await applyPendingDoseSchedule(tx, tenant, cycle.treatment, cycle, purchasedOn);
    const coverageEndOn = calculateCoverageEndOn({
      startDate: cycle.treatment.startDate,
      quantityPerCycle: cycle.treatment.quantityPerCycle.toString(),
      ...await effectiveDoseRate(tx, cycle.treatmentId, cycle.treatment),
      lastDeliveryOn: purchasedOn,
      lastDeliveryQuantity: input.quantity,
      previousCoverageEndOn: cycle.treatment.coverageEndOn,
      coverageManuallyAdjusted: false,
    });
    await tx.treatment.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.treatmentId } },
      data: {
        lastDeliveryOn: purchasedOn,
        deliveredQuantity: input.quantity,
        coverageEndOn,
        coverageManuallyAdjusted: false,
        coverageAdjustReason: null,
      },
    });

    const closed = await tx.refillCycle.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.id } },
      data: {
        status: 'delivered',
        closedAt: new Date(),
        version: { increment: 1 },
      },
    });
    await settleCycleTasks(tx, tenant, cycle.id, 'delivered');
    await syncCoverageFromInventory(tx, tenant, cycle.treatmentId);

    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: cycle.treatment.patientId,
        treatmentId: cycle.treatmentId,
        cycleId: cycle.id,
        type: 'external_purchase_recorded',
        body: input.notes ?? '',
        metadata: {
          external_purchase_id: purchase.id,
          quantity: input.quantity,
          place: input.place ?? null,
          cycle_outcome: 'delivered',
          next_cycle_id: null,
        },
        authorId: tenant.userId,
      },
    });
    await record(tx, {
      organizationId: tenant.organizationId,
      actorId: tenant.userId,
      action: 'cycle.close_external',
      subjectId: cycle.id,
      metadata: { outcome: 'delivered' },
    });
    return { cycle: closed, purchase, next_cycle: null };
}

cyclesRouter.get('/:id/follow-up', validateParams(cycleParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:read');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await findCycle(tx, tenant, id);
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    return followUpPayload(tx, id);
  });
  res.json(result);
});

const noticeChannelLabel = { whatsapp: 'WhatsApp', email: 'Gmail', telegram: 'Telegram', call: 'Llamada' } as const;
const moveTargets = {
  avisado: 'notified',
  confirmado: 'confirmed',
  cancelado: 'confirmed',
  preparado: 'prepared',
  entregado_mensajero: 'prepared',
  entregado: 'prepared',
  reenviar: 'prepared',
} as const;
const stageNameByState = { cancelado: 'Cancelado', entregado_mensajero: 'Entregado a Mensajero', entregado: 'Retiro Paciente', reenviar: 'Preparado' } as const;

/** Cambia el estado de seguimiento de una reposición, validando la transición y los datos del paso, y guarda su fecha y hora. */
cyclesRouter.post('/:id/follow-up', validateParams(cycleParams), validateBody(cycleFollowUpInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cycleFollowUpInput>;
  const to: FollowUpState = input.to_state;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await tx.refillCycle.findFirst({
      where: { AND: [{ id }, await branchScope(tx, tenant)] },
      include: { treatment: true },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (cycle.version !== input.expected_version) {
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else');
    }
    if (cycle.closedAt) throw new ApiError(409, 'CYCLE_CLOSED', 'El ciclo ya está cerrado');
    const from = await deriveFollowUpState(tx, cycle);
    if (!canFollowUp(from, to)) {
      throw new ApiError(400, 'INVALID_TRANSITION', `No se puede pasar de «${from}» a «${to}»`);
    }
    const missing = missingFields(to, input);
    if (missing.length) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Faltan datos obligatorios', Object.fromEntries(missing.map((field) => [field, 'Obligatorio'])));
    }

    if (to === 'entregado' && input.pickup_at) {
      const hours = await loadPickupHours(tx, tenant.organizationId, cycle.branchId);
      const problem = hours ? pickupProblem(new Date(input.pickup_at), hours.timezone, hours) : null;
      if (problem) throw new ApiError(400, 'VALIDATION_ERROR', problem, { pickup_at: problem });
    }

    // El tipo de entrega elegido una vez viaja a los estados siguientes si no se vuelve a indicar.
    const carriesDeliveryType = to === 'preparado' || to === 'entregado_mensajero' || to === 'entregado' || to === 'entregado_domicilio' || to === 'entregado_cliente';
    const deliveryType = carriesDeliveryType
      ? (input.delivery_type
        ?? (await tx.cycleStatusEvent.findFirst({
          where: { cycleId: id, deliveryType: { not: null } },
          orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
          select: { deliveryType: true },
        }))?.deliveryType
        ?? null)
      : null;

    let warnings: Array<{ code: string; message: string }> = [];
    if (isClosingState(to)) {
      await assertNotCancelled(tx, cycle);
      if (to === 'entregado_cliente') {
        if (cycle.treatment.status !== 'active') throw new ApiError(409, 'INVALID_STATUS', 'Only active treatments can receive deliveries');
        await assertPrescriptionValid(tx, tenant.organizationId, cycle.treatment);
        await deliverCore(tx, tenant, cycle.treatment, cycle, {
          quantity: input.quantity ?? Number(cycle.expectedQuantity),
          delivered_on: input.delivered_on ?? input.delivered_at?.slice(0, 10) ?? todayOnly().toISOString().slice(0, 10),
          picked_up_by: input.picked_up_by ?? 'patient',
          picked_up_by_name: null,
          notes: input.note ?? null,
          open_next_cycle: false,
        }, null);
      } else {
        await closeExternalCore(tx, tenant, cycle, {
          quantity: input.quantity!,
          purchased_on: input.purchased_on!,
          place: input.pharmacy ?? null,
          notes: input.note ?? null,
        });
      }
    } else {
      let stageId: string | undefined;
      if (to === 'cancelado' || to === 'entregado_mensajero' || to === 'entregado' || to === 'reenviar') {
        const stageName = stageNameByState[to];
        const stage = await tx.pipelineStage.findFirst({
          where: { systemStatus: moveTargets[to], name: { equals: stageName, mode: 'insensitive' }, pipeline: { key: 'refill_cycles' } },
          select: { id: true },
        });
        if (!stage) throw new ApiError(409, 'STAGE_NOT_FOUND', `Falta la etapa «${stageName}» en el tablero`);
        stageId = stage.id;
      }
      const channel = input.channel && to !== 'preparado' ? input.channel : null;
      const headline = channel
        ? `${channel === 'call' ? 'Llamada' : `Mensaje por ${noticeChannelLabel[channel]}`} · ${to === 'avisado' ? 'Aviso' : to === 'confirmado' ? 'Confirmación' : 'Cancelación'}${input.contact_name ? ` · Habló con: ${input.contact_name}` : ''}`
        : null;
      const pickupDay = input.pickup_on ?? input.pickup_at?.slice(0, 10);
      const pickup = (to === 'preparado' || to === 'entregado') && pickupDay ? `Fecha de recogida: ${pickupDay.split('-').reverse().join('/')}` : null;
      const deliveryTypeLine = deliveryType ? `Tipo de entrega: ${deliveryType === 'cliente' ? 'Retira el cliente' : 'Mensajero'}` : null;
      const courierDay = to === 'entregado_mensajero' ? (input.delivered_on ?? input.delivered_at?.slice(0, 10)) : undefined;
      const courierDate = courierDay ? `Fecha de entrega: ${courierDay.split('-').reverse().join('/')}` : null;
      // Una sola entrada en el historial del paciente: el cambio de estado y el contacto.
      const moved = await moveCycleTx(tx, tenant, id, {
        to_status: moveTargets[to as keyof typeof moveTargets],
        expected_version: input.expected_version,
        ...(stageId ? { stage_id: stageId } : {}),
        ...(input.confirm_out_of_stock ? { confirm_out_of_stock: true } : {}),
      }, {
        state: to,
        body: [headline, to === 'reenviar' ? 'El mensajero no pudo entregar: vuelve a Preparado para reenviarla' : null, deliveryTypeLine, pickup, courierDate, input.note].filter(Boolean).join('\n'),
        metadata: channel
          ? { channel, logged: true, contact_name: input.contact_name ?? null, note: input.note ?? null }
          : { note: input.note ?? null },
      });
      warnings = moved.warnings;
      if (to === 'avisado' && channel) {
        await tx.refillCycle.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id } },
          data: { noticeAttempts: { increment: 1 }, version: { increment: 1 } },
        });
      }
    }

    await recordStatusEvent(tx, tenant, {
      cycleId: cycle.id,
      treatmentId: cycle.treatmentId,
      fromState: from,
      toState: to,
      channel: input.channel ?? null,
      contactName: input.contact_name ?? null,
      note: input.note ?? null,
      deliveredBy: input.delivered_by ?? null,
      pharmacy: input.pharmacy ?? null,
      purchasedOn: input.purchased_on ? dateOnly(input.purchased_on) : null,
      deliveredAt: to === 'entregado_cliente'
        ? new Date(input.delivered_at ?? Date.now())
        : (to === 'entregado_mensajero' || to === 'reenviar') && input.delivered_at ? new Date(input.delivered_at) : null,
      pickupOn: (to === 'preparado' || to === 'entregado') && (input.pickup_on ?? input.pickup_at) ? dateOnly(input.pickup_on ?? input.pickup_at!.slice(0, 10)) : null,
      pickupAt: to === 'entregado' && input.pickup_at ? new Date(input.pickup_at) : null,
      quantity: input.quantity ?? null,
      deliveryType,
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.follow_up', subjectId: id, metadata: { from, to } });
    return { ...await followUpPayload(tx, id), warnings };
  });
  res.json(result);
});

cyclesRouter.post('/:id/move', validateParams(cycleParams), validateBody(cycleMoveInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'cycle:move');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cycleMoveInput>;

  const result = await withTenant(tenant.organizationId, async (tx) => {
    const before = await tx.refillCycle.findFirst({ where: { id }, select: { id: true, status: true, stageId: true, treatmentId: true } });
    const fromState = before ? await deriveFollowUpState(tx, before) : null;
    const moved = await moveCycleTx(tx, tenant, id, input);
    if (before && fromState) await recordIfChanged(tx, tenant, before, fromState);
    return moved;
  });
  res.json(result);
});

/** Mueve la reposición a otra columna/etapa (versión, existencias y posición incluidas). Lo usan `/move` y el seguimiento. */
export async function moveCycleTx(
  tx: Prisma.TransactionClient,
  tenant: NonNullable<Express.Request['tenant']>,
  id: string,
  input: z.infer<typeof cycleMoveInput>,
  followUp?: { state: FollowUpState; body: string; metadata: Record<string, string | boolean | null> },
) {
    const cycle = await tx.refillCycle.findFirst({
      where: { AND: [{ id }, await branchScope(tx, tenant)] },
      include: { treatment: { select: { id: true, patientId: true, status: true, medicationId: true } } },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();

    if (cycle.version !== input.expected_version) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    if (cycle.closedAt || ['delivered', 'not_picked_up', 'cancelled'].includes(cycle.status)) {
      throw new ApiError(409, 'CYCLE_CLOSED', 'Closed cycles cannot be moved');
    }
    const validation = validateCycleMove(cycle.status, input.to_status);
    if (!validation.ok) throw new ApiError(validation.status, validation.code, validation.message);
    if (validation.to === 'prepared') await assertNotCancelled(tx, cycle);

    const warnings: Array<{ code: string; message: string }> = [];
    // Stock only gates the prepared column; other moves must stay cheap.
    const mark = validation.to === 'prepared' && cycle.status !== 'prepared'
      ? await tx.medicationStockMark.findFirst({
        where: { branchId: cycle.branchId, medicationId: cycle.treatment.medicationId },
      })
      : null;
    if (mark) {
      if (mark.level === 'out_of_stock' && !input.confirm_out_of_stock) {
        throw new ApiError(422, 'STOCK_OUT_OF_STOCK', 'Stock is out for this medication; confirm to move anyway', undefined, {
          branch_id: cycle.branchId,
          medication_id: cycle.treatment.medicationId,
          level: mark.level,
          reviewed_at: mark.reviewedAt.toISOString(),
          reviewed_by: mark.reviewedBy,
        });
      }
      if (mark.level === 'low') warnings.push({ code: 'STOCK_LOW', message: 'Stock is marked as low' });
      if (Date.now() - mark.reviewedAt.getTime() > 7 * 24 * 60 * 60 * 1000) {
        warnings.push({ code: 'STOCK_STALE', message: 'Stock was reviewed more than 7 days ago' });
      }
    }

    const columnCards = await tx.refillCycle.findMany({
      where: { branchId: cycle.branchId, status: validation.to, id: { not: cycle.id } },
      select: { id: true, boardPosition: true },
      orderBy: [{ boardPosition: 'asc' }, { expectedOn: 'asc' }, { id: 'asc' }],
    });
    const insertion = resolveInsertion(columnCards, input.after_id, input.before_id);
    if ('error' in insertion) throw new ApiError(400, insertion.error, 'after_id and before_id must be neighbours in the target column');
    if (insertion.rebalanced) {
      for (const assignment of insertion.assignments) {
        await tx.refillCycle.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: assignment.id } },
          // Rebalancing changes the visible order of these cards too.
          data: { boardPosition: assignment.position, version: { increment: 1 } },
        });
      }
    }

    // Al cambiar de columna la reposición deja su etapa anterior (p. ej. "Creado") y toma la de la nueva columna;
    // al reordenar dentro de la misma columna conserva la suya. `stage_id` fija la etapa de destino.
    let nextStageId: string | null = cycle.status === validation.to ? cycle.stageId : null;
    if (input.stage_id !== undefined) {
      if (input.stage_id) {
        const stage = await tx.pipelineStage.findFirst({ where: { id: input.stage_id } });
        if (!stage || stage.systemStatus !== validation.to) throw new ApiError(400, 'INVALID_STAGE', 'La etapa no pertenece a esa columna');
      }
      nextStageId = input.stage_id;
    }

    const fromStage = await stageNameFor(tx, cycle.status, cycle.stageId);
    const toStage = await stageNameFor(tx, validation.to, nextStageId);
    const changed = await tx.refillCycle.updateMany({
      where: { id: cycle.id, version: input.expected_version },
      data: { status: validation.to, boardPosition: insertion.position, stageId: nextStageId, version: { increment: 1 } },
    });
    if (changed.count === 0) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    await settleCycleTasks(tx, tenant, cycle.id, validation.to);

    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: cycle.treatment.patientId,
        treatmentId: cycle.treatment.id,
        cycleId: cycle.id,
        type: 'cycle_moved',
        body: followUp?.body ?? '',
        metadata: {
          from: cycle.status,
          to: validation.to,
          ...(fromStage ? { from_stage: fromStage } : {}),
          ...(toStage ? { to_stage: toStage } : {}),
          ...(followUp ? { follow_up_state: followUp.state, ...followUp.metadata } : {}),
        },
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.move', subjectId: cycle.id });
    const card = await loadCycleCard(tx, tenant, id, settings, today);
    if (!card) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    return { ...card, card, warnings };
}

/** Puts the cycle in a stage of its current column (null = the column's first stage). Status and version do not change. */
/**
 * Guarda (o descarta, con `null`) el cambio de dosis pendiente de una
 * reposición abierta. No toca el tratamiento: el cambio se aplica recién al
 * marcar la reposición como entregada.
 */
cyclesRouter.put('/:id/pending-dose-schedule', validateParams(cycleParams), validateBody(cyclePendingDoseInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cyclePendingDoseInput>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await findCycle(tx, tenant, id);
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (cycle.closedAt) throw new ApiError(409, 'CYCLE_CLOSED', 'El ciclo ya está cerrado');
    await tx.refillCycle.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: {
        pendingDoseSchedule: input.pending_dose_schedule ? normalizePendingDose(input.pending_dose_schedule) : Prisma.DbNull,
        // Cualquier cambio del ciclo sube la versión para que un tablero desactualizado reciba el 409.
        version: { increment: 1 },
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: input.pending_dose_schedule ? 'cycle.pending_dose_schedule.set' : 'cycle.pending_dose_schedule.clear', subjectId: id });
    const settings = await settingsFor(tx, tenant.organizationId);
    const card = await loadCycleCard(tx, tenant, id, settings, todayOnly());
    if (!card) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    return card;
  });
  res.json(result);
});

cyclesRouter.patch('/:id/stage', validateParams(cycleParams), validateBody(z.object({ stage_id: z.string().min(1).nullable() }).strict()), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'cycle:move');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const { stage_id: stageId } = req.body as { stage_id: string | null };
  await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await findCycle(tx, tenant, id);
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    const column = columnOf(cycle.status);
    if (!column) throw new ApiError(409, 'CYCLE_CANCELLED', 'Un ciclo cancelado no tiene etapa');
    if (stageId) {
      const stage = await tx.pipelineStage.findFirst({ where: { id: stageId } });
      if (!stage || stage.systemStatus !== column) throw new ApiError(400, 'STAGE_NOT_IN_COLUMN', 'La etapa no pertenece a la columna actual del ciclo');
    }
    const fromStage = await stageNameFor(tx, cycle.status, cycle.stageId);
    const toStage = await stageNameFor(tx, cycle.status, stageId);
    const fromState = await deriveFollowUpState(tx, cycle);
    await tx.refillCycle.update({ where: { organizationId_id: { organizationId: tenant.organizationId, id } }, data: { stageId } });
    await recordIfChanged(tx, tenant, cycle, fromState);
    if (fromStage && toStage && fromStage !== toStage) {
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: cycle.treatment.patientId,
          treatmentId: cycle.treatment.id,
          cycleId: cycle.id,
          type: 'cycle_moved',
          body: '',
          metadata: { from: cycle.status, to: cycle.status, from_stage: fromStage, to_stage: toStage },
          authorId: tenant.userId,
        },
      });
    }
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.stage', subjectId: id });
  });
  res.json({ cycle_id: id, stage_id: stageId });
});

cyclesRouter.patch('/:id/expected-on', validateParams(cycleParams), validateBody(cycleExpectedOnInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'cycle:edit-date');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cycleExpectedOnInput>;

  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await tx.refillCycle.findFirst({
      where: { AND: [{ id }, await branchScope(tx, tenant)] },
      include: { treatment: { select: { id: true, patientId: true } } },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    if (cycle.version !== input.expected_version) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    if (cycle.closedAt || ['delivered', 'not_picked_up', 'cancelled'].includes(cycle.status)) {
      throw new ApiError(409, 'CYCLE_CLOSED', 'Closed cycles cannot be edited');
    }
    const expectedOn = dateOnly(input.expected_on);
    const changed = await tx.refillCycle.updateMany({
      where: { id: cycle.id, version: input.expected_version },
      data: { expectedOn, version: { increment: 1 } },
    });
    if (changed.count === 0) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: cycle.treatment.patientId,
        treatmentId: cycle.treatment.id,
        cycleId: cycle.id,
        type: 'treatment_updated',
        body: input.reason ?? '',
        metadata: {
          expected_on: input.expected_on,
          previous_expected_on: cycle.expectedOn.toISOString().slice(0, 10),
          ...(input.reason ? { reason: input.reason } : {}),
        },
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.edit_date', subjectId: cycle.id });
    const card = await loadCycleCard(tx, tenant, id, settings, today);
    if (!card) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    return card;
  });
  res.json(result);
});

cyclesRouter.patch('/:id', validateParams(cycleParams), validateBody(cycleEditInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const { id } = res.locals.validatedParams as z.infer<typeof cycleParams>;
  const input = req.body as z.infer<typeof cycleEditInput>;
  if (input.expected_on !== undefined) requirePermission(tenant.permissions, 'cycle:edit-date');

  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycle = await tx.refillCycle.findFirst({
      where: { AND: [{ id }, await branchScope(tx, tenant)] },
      include: { treatment: { select: { id: true, patientId: true } } },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    if (cycle.version !== input.expected_version) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    if (cycle.closedAt || ['delivered', 'not_picked_up', 'cancelled'].includes(cycle.status)) {
      throw new ApiError(409, 'CYCLE_CLOSED', 'Closed cycles cannot be edited');
    }
    const data: Prisma.RefillCycleUncheckedUpdateManyInput = { version: { increment: 1 } };
    const changes: Record<string, unknown> = {};
    if (input.expected_on !== undefined) {
      data.expectedOn = dateOnly(input.expected_on);
      changes.expected_on = input.expected_on;
      changes.previous_expected_on = cycle.expectedOn.toISOString().slice(0, 10);
    }
    if (input.expected_quantity !== undefined) {
      data.expectedQuantity = input.expected_quantity;
      changes.expected_quantity = input.expected_quantity;
      changes.previous_expected_quantity = cycle.expectedQuantity.toString();
    }
    if (input.priority !== undefined) {
      data.priority = input.priority;
      changes.priority = input.priority;
      changes.previous_priority = cycle.priority;
    }
    if (input.type !== undefined) {
      data.type = input.type;
      changes.type = input.type;
      changes.previous_type = cycle.type;
    }
    const changed = await tx.refillCycle.updateMany({ where: { id: cycle.id, version: input.expected_version }, data });
    if (changed.count === 0) {
      const card = await loadCycleCard(tx, tenant, id, settings, today);
      throw new ApiError(409, 'STALE_VERSION', 'The cycle was changed by someone else', undefined, { card });
    }
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: cycle.treatment.patientId,
        treatmentId: cycle.treatment.id,
        cycleId: cycle.id,
        type: 'treatment_updated',
        body: input.reason ?? '',
        metadata: { ...changes, ...(input.reason ? { reason: input.reason } : {}) } as Prisma.InputJsonObject,
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.edit', subjectId: cycle.id });
    const card = await loadCycleCard(tx, tenant, id, settings, today);
    if (!card) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    return card;
  });
  res.json(result);
});

/**
 * Valida un cambio de dosis pendiente con las reglas de una programación real
 * (con una fecha de vigencia de relleno: la verdadera se fija al entregar) y
 * devuelve los campos tal como se guardan.
 */
function normalizePendingDose(raw: Record<string, string>): Prisma.InputJsonObject {
  const { effective_from: _ignored, ...fields } = raw;
  doseScheduleCreateInput.parse({ ...fields, effective_from: todayOnly().toISOString().slice(0, 10) });
  return fields;
}

const OPEN = ['to_notify', 'notified', 'confirmed', 'prepared'] as const;

/** Active treatments that have no open cycle: the only ones a cycle can be created for. */
cyclesRouter.get('/eligible-treatments', validateQuery(eligibleTreatmentsQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const query = res.locals.validatedQuery as z.infer<typeof eligibleTreatmentsQuery>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    const patientIds = query.q ? await accentInsensitiveIds(tx, 'patients', ['full_name'], query.q) : [];
    let rows = await tx.treatment.findMany({
      where: {
        AND: [
          { status: 'active', cycles: { none: { closedAt: null, status: { in: [...OPEN] } } } },
          await requiredBranchScope(tx, tenant),
          query.q ? { patientId: { in: patientIds } } : {},
          query.patient_id ? { patientId: query.patient_id } : {},
        ],
      },
      include: {
        patient: { select: { id: true, fullName: true } },
        medication: { select: { genericName: true, brandName: true, presentation: true, doseUnit: true } },
        responsibleUser: { select: { id: true, name: true } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 200,
    });
    // Solo se repone si el tratamiento no tiene fecha de fin o su cobertura aún no llega a ella.
    rows = rows.filter((row) => !coverageReachesEndDate(row.endDate, row.coverageEndOn)).slice(0, 50);
    const branches = await tx.branch.findMany({ where: { id: { in: [...new Set(rows.map((row) => row.branchId))] } }, select: { id: true, name: true } });
    const branchNames = new Map(branches.map((branch) => [branch.id, branch.name]));
    return rows.map((row) => ({
      id: row.id,
      name: row.name ?? null,
      prescriber_name: row.prescriberName ?? null,
      branch_name: branchNames.get(row.branchId) ?? null,
      patient: { id: row.patient.id, name: row.patient.fullName },
      medication_name: row.medication.brandName || row.medication.genericName || row.medication.presentation,
      medication: `${row.medication.brandName || row.medication.genericName || row.medication.presentation} ${row.presentation ?? row.medication.presentation}`.trim(),
      dose_unit: row.doseUnit ?? row.medication.doseUnit,
      presentation: row.presentation ?? row.medication.presentation,
      created_at: row.createdAt.toISOString(),
      branch_id: row.branchId,
      quantity_per_cycle: row.quantityPerCycle.toString(),
      delivered_quantity: row.deliveredQuantity?.toString() ?? null,
      quantity_to_consume: row.quantityToConsume?.toString() ?? null,
      notice_lead_days: row.noticeLeadDays ?? null,
      coverage_end_on: row.coverageEndOn ? row.coverageEndOn.toISOString().slice(0, 10) : null,
      end_date: row.endDate ? row.endDate.toISOString().slice(0, 10) : null,
      responsible: row.responsibleUser ? { id: row.responsibleUser.id, name: row.responsibleUser.name } : null,
    }));
  });
  res.json({ data });
});

/**
 * A cycle is always born from a treatment; there are no loose cycles. When the
 * request carries a `treatment_id` it attaches to that existing treatment (the
 * eligible-treatments flow). Otherwise it creates the treatment inline from the
 * patient/medication/branch/quantity the form collected, so the person filling
 * "Nuevo Ciclo" never has to manage a separate treatment record. Dosing fields
 * aren't collected by that form, so they get the minimal default of once a day.
 */
cyclesRouter.post('/', validateBody(cycleCreateInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'treatments:write');
  const input = req.body as z.infer<typeof cycleCreateInput>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    let treatment = input.treatment_id
      ? await tx.treatment.findFirst({ where: { AND: [{ id: input.treatment_id }, await requiredBranchScope(tx, tenant)] } })
      : null;
    if (input.treatment_id && !treatment) throw new ApiError(404, 'NOT_FOUND', 'Treatment not found');
    if (treatment) {
      if (treatment.status !== 'active') throw new ApiError(409, 'INVALID_STATUS', 'Only active treatments can have cycles');
      if (await tx.refillCycle.findFirst({ where: { treatmentId: treatment.id, closedAt: null, status: { in: [...OPEN] } } })) {
        throw new ApiError(409, 'OPEN_CYCLE_EXISTS', 'The treatment already has an open cycle');
      }
      if (coverageReachesEndDate(treatment.endDate, treatment.coverageEndOn)) {
        throw new ApiError(409, 'COVERAGE_REACHES_END_DATE', 'El tratamiento ya tiene cobertura hasta su fecha de fin: no necesita más reposiciones.');
      }
    } else {
      if (!await findAccessiblePatient(tx, tenant, input.patient_id!, { archivedAt: null })) {
        throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      }
      if (!await canAccessBranch(tx, tenant, input.branch_id!)) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
      const medication = await tx.medication.findFirst({ where: { id: input.medication_id!, archivedAt: null }, select: { id: true } });
      if (!medication) throw new ApiError(400, 'INVALID_MEDICATION', 'Medication not found');
      if (input.responsible_user_id) {
        const member = await tx.member.findFirst({ where: { organizationId: tenant.organizationId, userId: input.responsible_user_id }, select: { id: true } });
        if (!member) throw new ApiError(400, 'INVALID_RESPONSIBLE_USER', 'Responsible user must belong to this organization');
      }
      treatment = await tx.treatment.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: input.patient_id!,
          medicationId: input.medication_id!,
          branchId: input.branch_id!,
          name: input.name ?? null,
          responsibleUserId: input.responsible_user_id ?? null,
          dosePerIntake: 1,
          intakesPerDay: 1,
          quantityPerCycle: input.quantity_per_cycle!,
          startDate: today,
          status: 'active',
          statusChangedAt: new Date(),
          coverageEndOn: input.coverage_end_on ? dateOnly(input.coverage_end_on) : null,
          coverageManuallyAdjusted: Boolean(input.coverage_end_on),
        } as Prisma.TreatmentUncheckedCreateInput,
      });
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId, patientId: treatment.patientId, treatmentId: treatment.id,
          type: 'treatment_created', body: '', metadata: {}, authorId: tenant.userId,
        },
      });
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'treatment.create', subjectId: treatment.id });
    }
    const expectedOn = input.expected_on ? dateOnly(input.expected_on) : (treatment.coverageEndOn ?? today);
    const cycle = await tx.refillCycle.create({
      data: {
        organizationId: tenant.organizationId,
        treatmentId: treatment.id,
        branchId: treatment.branchId,
        // Toda reposición nueva entra en "Creado" (estado "Por avisar", etapa inicial); de ahí la mueve el usuario.
        status: 'to_notify',
        stageId: await initialStageId(tx),
        createdByUserId: tenant.userId,
        ...await nextCreatedOrder(tx, tenant.organizationId, treatment.branchId),
        expectedOn,
        expectedQuantity: input.expected_quantity ?? treatment.deliveredQuantity ?? treatment.quantityPerCycle,
        suggestedNoticeOn: new Date(expectedOn.getTime() - (treatment.noticeLeadDays ?? settings.noticeLeadDays) * 86_400_000),
        priority: input.priority ?? null,
        type: input.type ?? null,
        ...(input.treatment_id && input.pending_dose_schedule ? { pendingDoseSchedule: normalizePendingDose(input.pending_dose_schedule) } : {}),
      } as Prisma.RefillCycleUncheckedCreateInput,
    });
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId, patientId: treatment.patientId, treatmentId: treatment.id, cycleId: cycle.id,
        type: 'treatment_updated', body: 'Ciclo creado desde el tablero', metadata: { created_cycle_id: cycle.id, status: 'to_notify' }, authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'cycle.create', subjectId: cycle.id });
    return loadCycleCard(tx, tenant, cycle.id, settings, today);
  });
  res.status(201).json(result);
});

/**
 * Batch actions over table selections. Always requires `confirm: true`; the
 * branch scope is applied to every id, closed cycles are skipped and reported.
 */
cyclesRouter.post('/batch', validateBody(cycleBatchInput), async (req, res) => {
  const tenant = req.tenant!;
  const input = req.body as z.infer<typeof cycleBatchInput>;
  requirePermission(tenant.permissions, input.action === 'change_stage' || input.action === 'archive' ? 'cycle:move' : 'treatments:write');
  if (input.action === 'assign_responsible') requirePermission(tenant.permissions, 'treatments:change-responsible');
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const cycles = await tx.refillCycle.findMany({
      where: { AND: [{ id: { in: input.ids } }, await branchScope(tx, tenant)] },
      include: { treatment: { select: { id: true, patientId: true, medicationId: true } } },
    });
    const open = cycles.filter((cycle) => !cycle.closedAt && (OPEN as readonly string[]).includes(cycle.status));
    const skipped = input.ids.filter((id) => !open.some((cycle) => cycle.id === id));
    const userId = 'responsible_user_id' in input ? input.responsible_user_id : 'assigned_to' in input ? input.assigned_to : null;
    if (userId && !await tx.member.findFirst({ where: { organizationId: tenant.organizationId, userId }, select: { id: true } })) {
      throw new ApiError(400, 'INVALID_RESPONSIBLE_USER', 'User must belong to this organization');
    }
    const note = (cycle: (typeof open)[number], type: 'cycle_moved' | 'treatment_updated' | 'task', body: string, metadata: Prisma.InputJsonObject) =>
      tx.activity.create({
        data: {
          organizationId: tenant.organizationId, patientId: cycle.treatment.patientId, treatmentId: cycle.treatment.id,
          cycleId: cycle.id, type, body, metadata, authorId: tenant.userId,
        },
      });

    // Moving to Prepared needs stock; like a single move, out-of-stock cycles wait for explicit confirmation.
    let blocked: string[] = [];
    let toApply = open;
    if (input.action === 'change_stage' && input.to_status === 'prepared' && !input.confirm_out_of_stock) {
      const marks = await tx.medicationStockMark.findMany({
        where: { level: 'out_of_stock', OR: open.map((cycle) => ({ branchId: cycle.branchId, medicationId: cycle.treatment.medicationId })) },
        select: { branchId: true, medicationId: true },
      });
      const out = new Set(marks.map((mark) => `${mark.branchId}:${mark.medicationId}`));
      blocked = open.filter((cycle) => out.has(`${cycle.branchId}:${cycle.treatment.medicationId}`)).map((cycle) => cycle.id);
      toApply = open.filter((cycle) => !blocked.includes(cycle.id));
    }
    // Las que están en «Cancelado» no avanzan a Preparado: se omiten y se reportan como saltadas.
    if (input.action === 'change_stage' && input.to_status === 'prepared') {
      const stillApplied: typeof toApply = [];
      for (const cycle of toApply) {
        if (await isInCancelledStage(tx, cycle)) skipped.push(cycle.id);
        else stillApplied.push(cycle);
      }
      toApply = stillApplied;
    }

    for (const cycle of toApply) {
      if (input.action === 'assign_responsible') {
        await tx.treatment.update({ where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.treatment.id } }, data: { responsibleUserId: input.responsible_user_id } });
        await tx.refillCycle.update({ where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.id } }, data: { version: { increment: 1 } } });
        await note(cycle, 'treatment_updated', 'Responsable cambiado por lote', { batch: true, responsible_user_id: input.responsible_user_id });
      } else if (input.action === 'change_stage') {
        await tx.refillCycle.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.id } },
          data: { status: input.to_status, boardPosition: null, version: { increment: 1 } },
        });
        await settleCycleTasks(tx, tenant, cycle.id, input.to_status);
        await note(cycle, 'cycle_moved', '', { batch: true, from: cycle.status, to: input.to_status });
      } else if (input.action === 'create_tasks') {
        await tx.task.create({
          data: {
            organizationId: tenant.organizationId, branchId: cycle.branchId, type: 'other', title: input.title, status: 'open',
            assignedTo: input.assigned_to ?? null, dueAt: input.due_on ? dateOnly(input.due_on) : null,
            patientId: cycle.treatment.patientId, treatmentId: cycle.treatment.id, cycleId: cycle.id,
          },
        });
        await note(cycle, 'task', input.title, { batch: true });
      } else {
        await tx.refillCycle.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: cycle.id } },
          data: { status: 'cancelled', closedAt: new Date(), version: { increment: 1 } },
        });
        await settleCycleTasks(tx, tenant, cycle.id, 'cancelled');
        await note(cycle, 'treatment_updated', input.reason ?? 'Ciclo archivado por lote', { batch: true, cancelled: true });
      }
    }
    await record(tx, {
      organizationId: tenant.organizationId, actorId: tenant.userId, action: `cycle.batch.${input.action}`,
      metadata: { requested: input.ids.length, applied: toApply.length, skipped: skipped.length, blocked: blocked.length },
    });
    return { action: input.action, requested: input.ids.length, applied: toApply.length, skipped, blocked_out_of_stock: blocked };
  });
  res.json(result);
});
