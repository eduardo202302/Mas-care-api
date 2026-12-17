import type { Prisma } from '@prisma/client';
import { allowedNext, type FollowUpState } from '../../domain/cycleFollowUp.js';
import { pickupHours } from '../../domain/pickupHours.js';
import { stageNameFor } from '../pipelines/cancelledStage.js';
import { settingsFor } from '../board/service.js';

type Tx = Prisma.TransactionClient;
type Tenant = NonNullable<Express.Request['tenant']>;

const stateByStatus: Record<string, FollowUpState> = {
  to_notify: 'creado',
  notified: 'avisado',
  confirmed: 'confirmado',
  prepared: 'preparado',
  cancelled: 'cancelado',
  delivered: 'entregado_cliente',
  not_picked_up: 'entregado_cliente',
};

type CycleRef = { id: string; status: string; stageId: string | null };

/** Estado de seguimiento actual: la etapa «Cancelado» y la compra externa no son estados propios de la reposición. */
export async function deriveFollowUpState(tx: Tx, cycle: CycleRef): Promise<FollowUpState> {
  if (cycle.status === 'delivered' || cycle.status === 'not_picked_up') {
    const last = await tx.cycleStatusEvent.findFirst({
      where: { cycleId: cycle.id },
      orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
      select: { toState: true },
    });
    if (last?.toState === 'compra_externa' || last?.toState === 'entregado_domicilio') return last.toState;
    return 'entregado_cliente';
  }
  if (cycle.status !== 'cancelled') {
    const stageName = (await stageNameFor(tx, cycle.status, cycle.stageId))?.trim().toLowerCase();
    if (stageName === 'cancelado') return 'cancelado';
    if (stageName === 'entregado a mensajero') return 'entregado_mensajero';
    if (stageName === 'retiro paciente') return 'entregado';
  }
  return stateByStatus[cycle.status] ?? 'creado';
}

export type StatusEventInput = {
  cycleId: string;
  treatmentId: string;
  fromState: FollowUpState | null;
  toState: FollowUpState;
  channel?: string | null;
  contactName?: string | null;
  note?: string | null;
  deliveredBy?: string | null;
  pharmacy?: string | null;
  purchasedOn?: Date | null;
  pickupOn?: Date | null;
  pickupAt?: Date | null;
  deliveredAt?: Date | null;
  quantity?: number | null;
  deliveryType?: string | null;
};

export async function recordStatusEvent(tx: Tx, tenant: Tenant, input: StatusEventInput) {
  return tx.cycleStatusEvent.create({
    data: {
      organizationId: tenant.organizationId,
      cycleId: input.cycleId,
      treatmentId: input.treatmentId,
      fromState: input.fromState,
      toState: input.toState,
      userId: tenant.userId,
      channel: input.channel ?? null,
      contactName: input.contactName ?? null,
      note: input.note ?? null,
      deliveredBy: input.deliveredBy ?? null,
      pharmacy: input.pharmacy ?? null,
      purchasedOn: input.purchasedOn ?? null,
      pickupOn: input.pickupOn ?? null,
      pickupAt: input.pickupAt ?? null,
      deliveredAt: input.deliveredAt ?? null,
      quantity: input.quantity ?? null,
      deliveryType: input.deliveryType ?? null,
    } as Prisma.CycleStatusEventUncheckedCreateInput,
  });
}

/** Día de la compañía (AAAA-MM-DD) según su zona horaria. */
function companyDay(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Día (de la compañía) de creación y número de la reposición ese día en su sucursal; vuelve a 1 cada día. Se llama justo antes de crearla. */
export async function nextCreatedOrder(tx: Tx, organizationId: string, branchId: string): Promise<{ createdOn: Date; createdOrder: number }> {
  const settings = await settingsFor(tx, organizationId);
  const day = companyDay(new Date(), settings.timezone);
  const createdOn = new Date(`${day}T00:00:00.000Z`);
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`created-order:${organizationId}:${branchId}:${day}`}))`;
  const [current, archived] = await Promise.all([
    tx.refillCycle.aggregate({ where: { branchId, createdOn }, _max: { createdOrder: true } }),
    tx.refillCycleH.aggregate({ where: { branchId, createdOn }, _max: { createdOrder: true } }),
  ]);
  return { createdOn, createdOrder: Math.max(current._max.createdOrder ?? 0, archived._max.createdOrder ?? 0) + 1 };
}

/** Registra el cambio solo si el estado de seguimiento cambió (las rutas antiguas de mover/etapa/entregar lo usan). */
export async function recordIfChanged(tx: Tx, tenant: Tenant, cycle: CycleRef & { treatmentId: string }, fromState: FollowUpState, extra: Partial<StatusEventInput> = {}) {
  const fresh = await tx.refillCycle.findFirst({ where: { id: cycle.id }, select: { id: true, status: true, stageId: true } });
  if (!fresh) return;
  const toState = await deriveFollowUpState(tx, fresh);
  if (toState === fromState) return;
  await recordStatusEvent(tx, tenant, { cycleId: cycle.id, treatmentId: cycle.treatmentId, fromState, toState, ...extra });
}

/** Horario que limita la hora de recogida (sucursal; si no tiene, compañía) y la zona horaria en que se lee. */
export async function loadPickupHours(tx: Tx, organizationId: string, branchId: string) {
  const [branch, organization, settings] = await Promise.all([
    tx.branch.findUnique({ where: { id: branchId }, select: { openingHours: true } }),
    tx.organization.findUnique({ where: { id: organizationId }, select: { businessHours: true } }),
    settingsFor(tx, organizationId),
  ]);
  const hours = pickupHours(branch?.openingHours, organization?.businessHours);
  return hours ? { ...hours, timezone: settings.timezone } : null;
}

const dateOnlyString = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);

type StatusEventRow = Prisma.CycleStatusEventGetPayload<object>;

function presentStatusEvent(row: StatusEventRow, names: Map<string, string>, creator: { id: string; name: string } | null) {
  return {
    id: row.id,
    cycle_id: row.cycleId,
    from_state: row.fromState,
    to_state: row.toState,
    occurred_at: row.occurredAt.toISOString(),
    user: row.userId ? { id: row.userId, name: names.get(row.userId) ?? '' } : row.toState === 'creado' ? creator : null,
    channel: row.channel,
    contact_name: row.contactName,
    note: row.note,
    delivered_by: row.deliveredBy,
    pharmacy: row.pharmacy,
    purchased_on: dateOnlyString(row.purchasedOn),
    pickup_on: dateOnlyString(row.pickupOn),
    pickup_at: row.pickupAt ? row.pickupAt.toISOString() : null,
    delivered_at: row.deliveredAt ? row.deliveredAt.toISOString() : null,
    quantity: row.quantity === null ? null : Number(row.quantity),
    delivery_type: row.deliveryType,
  };
}

/** Historial de estados de todas las reposiciones de un tratamiento: las vigentes y las que ya pasaron al histórico (tablas `_h`). */
export async function treatmentStatusEvents(tx: Tx, treatmentId: string) {
  const [live, archived] = await Promise.all([
    tx.cycleStatusEvent.findMany({ where: { treatmentId } }),
    tx.cycleStatusEventH.findMany({ where: { treatmentId } }),
  ]);
  const rows = [...live, ...archived].sort(
    (a, b) => b.occurredAt.getTime() - a.occurredAt.getTime() || (a.id < b.id ? 1 : -1),
  );
  const userIds = [...new Set(rows.map((row) => row.userId).filter((id): id is string => Boolean(id)))];
  const users = userIds.length ? await tx.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } }) : [];
  const names = new Map(users.map((user) => [user.id, user.name]));
  return rows.map((row) => presentStatusEvent(row, names, null));
}

export async function followUpPayload(tx: Tx, cycleId: string) {
  const cycle = await tx.refillCycle.findFirstOrThrow({
    where: { id: cycleId },
    select: { id: true, status: true, stageId: true, version: true, closedAt: true, createdAt: true, createdByUserId: true, treatmentId: true, branchId: true, organizationId: true, preparedOn: true, preparedOrder: true },
  });
  const currentState = await deriveFollowUpState(tx, cycle);
  const rows = await tx.cycleStatusEvent.findMany({
    where: { cycleId },
    orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
  });
  const userIds = [...new Set([...rows.map((row) => row.userId), cycle.createdByUserId].filter((id): id is string => Boolean(id)))];
  const users = userIds.length
    ? await tx.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } })
    : [];
  const names = new Map(users.map((user) => [user.id, user.name]));
  // Quién creó la reposición: la persona que la registró; si la creó el trabajo automático, «Sistema».
  let creator: { id: string; name: string } | null = cycle.createdByUserId
    ? { id: cycle.createdByUserId, name: names.get(cycle.createdByUserId) ?? '' }
    : null;
  if (!creator) {
    const automatic = await tx.activity.findFirst({ where: { cycleId, metadata: { path: ['auto_generated'], equals: true } }, select: { id: true } });
    if (automatic) creator = { id: 'system', name: 'Sistema' };
  }
  const events = rows.map((row) => presentStatusEvent(row, names, creator));
  if (!rows.some((row) => row.toState === 'creado')) {
    events.push({
      id: `created-${cycle.id}`,
      cycle_id: cycle.id,
      from_state: null,
      to_state: 'creado',
      occurred_at: cycle.createdAt.toISOString(),
      user: creator,
      channel: null,
      contact_name: null,
      note: null,
      delivered_by: null,
      pharmacy: null,
      purchased_on: null,
      pickup_on: null,
      pickup_at: null,
      delivered_at: null,
      quantity: null,
      delivery_type: null,
    });
  }
  return {
    cycle_id: cycle.id,
    version: cycle.version,
    current_state: currentState,
    allowed_next: cycle.closedAt ? [] : [...allowedNext(currentState)],
    closed: cycle.closedAt !== null,
    prepared_on: dateOnlyString(cycle.preparedOn),
    prepared_order: cycle.preparedOrder,
    events,
    pickup_hours: await loadPickupHours(tx, cycle.organizationId, cycle.branchId),
  };
}
