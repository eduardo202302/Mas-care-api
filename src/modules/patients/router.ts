import { Router, type NextFunction, type Request, type Response } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { puede } from '../../domain/permissions.js';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { ApiError } from '../../infra/errors.js';
import { findAccessiblePatient, canAccessBranch, patientWhere } from '../../infra/patient-access.js';
import { paginate, resolvePaging } from '../../infra/pagination.js';
import { withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds, idIn, numericIdMatches } from '../../lib/search.js';
import { resolveTenant } from '../../infra/tenant.js';
import { validateBody, validateParams, validateQuery } from '../../infra/validate.js';
import { randomBytes } from 'node:crypto';
import { record } from '../audit/record.js';
import { hashLinkToken } from '../webhooks/telegram.js';
import { customFilter, resolveCustomValues } from '../custom-properties/service.js';
import {
  activityInput, activityListQuery, caregiverInput, caregiverParams, caregiverPatch,
  consentInput, consentParams, contactConsentInput, duplicateCheck, patientConditionInput, patientConditionParams, patientConditionPatch,
  patientCreate, patientDoctorInput, patientDoctorParams, patientDoctorPatch,
  patientListQuery, patientParams, patientPatch,
} from '../../schemas/patient.js';
import { patientTransferListQuery, transferInput } from '../../schemas/transfer.js';
import { consentEvidenceAbsolutePath, consentEvidenceRelativePath, consentEvidenceUpload, removeStoredFile } from '../../infra/fileStorage.js';
import { summarizeChanges } from '../treatments/router.js';

export const patientsRouter = Router();
patientsRouter.use(resolveTenant);

const requirePermission = (role: Parameters<typeof puede>[0], action: Parameters<typeof puede>[1]) => {
  if (!puede(role, action)) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
};
const nonEmpty = <T extends object>(value: T) => Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined));
function isUniqueConflict(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
const DUPLICATE_MESSAGES = {
  documentId: 'Ya existe un paciente con este documento.',
  phone: 'Ya existe un paciente con este teléfono.',
} as const;
/** Which of document/phone already belong to another active patient of the organization. Never exposes who. */
async function findDuplicateFields(
  tx: Prisma.TransactionClient,
  organizationId: string,
  input: { documentId?: string | null | undefined; phone?: string | null | undefined },
  excludeId?: string,
) {
  const base = { organizationId, archivedAt: null, ...(excludeId ? { NOT: { id: excludeId } } : {}) };
  const [byDocument, byPhone] = await Promise.all([
    input.documentId ? tx.patient.findFirst({ where: { ...base, documentId: input.documentId }, select: { id: true } }) : null,
    input.phone ? tx.patient.findFirst({ where: { ...base, phone: input.phone }, select: { id: true } }) : null,
  ]);
  return [...(byDocument ? ['documentId' as const] : []), ...(byPhone ? ['phone' as const] : [])];
}
function assertNoDuplicates(fields: ('documentId' | 'phone')[]) {
  if (!fields.length) return;
  throw new ApiError(409, 'PATIENT_DUPLICATE', fields.length === 2 ? 'Ya existe un paciente con este documento y teléfono.' : DUPLICATE_MESSAGES[fields[0]!], Object.fromEntries(fields.map((field) => [field, DUPLICATE_MESSAGES[field]])));
}
const assertResponsibleMember = async (tx: Prisma.TransactionClient, organizationId: string, userId?: string | null) => {
  if (!userId) return;
  const member = await tx.member.findFirst({ where: { organizationId, userId }, select: { id: true } });
  if (!member) throw new ApiError(400, 'INVALID_RESPONSIBLE_USER', 'Responsible user must belong to this organization');
};
const assertCourierMember = async (tx: Prisma.TransactionClient, organizationId: string, userId?: string | null) => {
  if (!userId) return;
  const member = await tx.member.findFirst({ where: { organizationId, userId }, select: { id: true } });
  if (!member) throw new ApiError(400, 'INVALID_COURIER_USER', 'El mensajero debe pertenecer a esta compañía.', { courierUserId: 'El mensajero debe pertenecer a esta compañía.' });
};

/** Último mensajero que llevó un pedido al paciente: la entrega al paciente más reciente que pasó por un mensajero. */
async function lastCourierDelivery(tx: Prisma.TransactionClient, organizationId: string, patientId: string) {
  const treatments = await tx.treatment.findMany({ where: { organizationId, patientId }, select: { id: true } });
  if (!treatments.length) return null;
  const treatmentIds = treatments.map((treatment) => treatment.id);
  const delivered = await tx.cycleStatusEvent.findMany({
    where: { organizationId, treatmentId: { in: treatmentIds }, toState: 'entregado_cliente' },
    orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
    take: 20,
    select: { cycleId: true, occurredAt: true, deliveredAt: true },
  });
  if (!delivered.length) return null;
  const dispatches = await tx.cycleStatusEvent.findMany({
    where: { organizationId, cycleId: { in: delivered.map((event) => event.cycleId) }, toState: 'entregado_mensajero', deliveredBy: { not: null } },
    orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
    select: { cycleId: true, deliveredBy: true },
  });
  const courierByCycle = new Map<string, string>();
  for (const event of dispatches) if (event.deliveredBy && !courierByCycle.has(event.cycleId)) courierByCycle.set(event.cycleId, event.deliveredBy);
  for (const event of delivered) {
    const courier = courierByCycle.get(event.cycleId);
    if (courier) return { courier, deliveredAt: (event.deliveredAt ?? event.occurredAt).toISOString() };
  }
  return null;
}

type PatientChange = { field: string; label: string; from: string | null; to: string | null };

const changeDate = (value: Date | null | undefined) => (value ? value.toISOString().slice(0, 10) : null);
const changeText = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' ? null : String(value);
const preferredChannelLabels: Record<string, string> = { whatsapp: 'WhatsApp', call: 'Llamada', sms: 'SMS', telegram: 'Telegram', email: 'Gmail' };
const channelLabel = (value: string | null) => (value ? preferredChannelLabels[value] ?? value : null);
const paymentMethodLabels: Record<string, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia' };
const deliveryTypeLabels: Record<string, string> = { cliente: 'Retira el cliente', mensajero: 'Mensajero' };
const labelOf = (labels: Record<string, string>, value: string | null) => (value ? labels[value] ?? value : null);

async function branchLabelById(tx: Prisma.TransactionClient, id: string | null): Promise<string | null> {
  if (!id) return null;
  const branch = await tx.branch.findUnique({ where: { id }, select: { name: true } });
  return branch?.name ?? null;
}
async function userLabelById(tx: Prisma.TransactionClient, id: string | null): Promise<string | null> {
  if (!id) return null;
  const user = await tx.user.findUnique({ where: { id }, select: { name: true } });
  return user?.name ?? null;
}

/**
 * Describe el PATCH de paciente en el historial. Sin esto la actividad
 * quedaba como «Datos del Paciente Actualizados» sin decir qué se tocó.
 */
async function patientChanges(
  tx: Prisma.TransactionClient,
  before: Prisma.PatientGetPayload<object>,
  after: Prisma.PatientGetPayload<object>,
): Promise<PatientChange[]> {
  const changes: PatientChange[] = [];
  const push = (field: string, label: string, from: string | null, to: string | null) => {
    if ((from ?? '') !== (to ?? '')) changes.push({ field, label, from, to });
  };
  push('full_name', 'Nombre', changeText(before.fullName), changeText(after.fullName));
  push('document_id', 'Documento', changeText(before.documentId), changeText(after.documentId));
  push('birth_date', 'Fecha de nacimiento', changeDate(before.birthDate), changeDate(after.birthDate));
  push('phone', 'Teléfono', changeText(before.phone), changeText(after.phone));
  push('phone_has_whatsapp', 'WhatsApp', before.phoneHasWhatsapp ? 'Sí' : 'No', after.phoneHasWhatsapp ? 'Sí' : 'No');
  push('email', 'Correo', changeText(before.email), changeText(after.email));
  push(
    'preferred_channel',
    'Canal de comunicación',
    channelLabel(before.preferredChannel),
    channelLabel(after.preferredChannel),
  );
  push('payment_method', 'Forma de pago', labelOf(paymentMethodLabels, before.paymentMethod), labelOf(paymentMethodLabels, after.paymentMethod));
  push('delivery_type', 'Tipo de entrega', labelOf(deliveryTypeLabels, before.deliveryType), labelOf(deliveryTypeLabels, after.deliveryType));
  if (before.primaryBranchId !== after.primaryBranchId) {
    push('primary_branch_id', 'Sucursal', await branchLabelById(tx, before.primaryBranchId), await branchLabelById(tx, after.primaryBranchId));
  }
  if (before.responsibleUserId !== after.responsibleUserId) {
    push('responsible_user_id', 'Responsable', await userLabelById(tx, before.responsibleUserId), await userLabelById(tx, after.responsibleUserId));
  }
  if (changeText(before.careNotes) !== changeText(after.careNotes)) {
    changes.push({ field: 'care_notes', label: 'Notas de cuidado', from: null, to: null });
  }
  if (JSON.stringify(before.addressDetails ?? null) !== JSON.stringify(after.addressDetails ?? null)) {
    changes.push({ field: 'address_details', label: 'Dirección', from: null, to: null });
  }
  if (JSON.stringify(before.additionalAddresses ?? []) !== JSON.stringify(after.additionalAddresses ?? [])) {
    changes.push({ field: 'additional_addresses', label: 'Direcciones adicionales', from: null, to: null });
  }
  if (JSON.stringify(before.customValues) !== JSON.stringify(after.customValues)) {
    changes.push({ field: 'custom_values', label: 'Propiedades personalizadas', from: null, to: null });
  }
  return changes;
}

const range = (from?: string, to?: string) => ({
  ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
  ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
});
/** Date filters on the patient list: creation, activity, next refill date and coverage end. */
function dateFilters(query: z.infer<typeof patientListQuery>): Prisma.PatientWhereInput {
  const has = (from?: string, to?: string) => Boolean(from || to);
  const and: Prisma.PatientWhereInput[] = [];
  if (has(query.created_from, query.created_to)) and.push({ createdAt: range(query.created_from, query.created_to) });
  if (has(query.activity_from, query.activity_to)) and.push({ activities: { some: { occurredAt: range(query.activity_from, query.activity_to) } } });
  if (has(query.expected_from, query.expected_to)) and.push({ treatments: { some: { cycles: { some: { closedAt: null, expectedOn: range(query.expected_from, query.expected_to) } } } } });
  if (has(query.coverage_from, query.coverage_to)) and.push({ treatments: { some: { coverageEndOn: range(query.coverage_from, query.coverage_to) } } });
  return and.length ? { AND: and } : {};
}

const patientSortMap: Record<string, string> = { created_at: 'createdAt', full_name: 'fullName', document_id: 'documentId', birth_date: 'birthDate' };
function patientOrder(sort?: string[]): Prisma.PatientOrderByWithRelationInput[] {
  if (!sort?.length) return [{ primaryBranchId: 'asc' }, { createdAt: 'desc' }, { id: 'desc' }];
  return [{ primaryBranchId: 'asc' }, ...sort.map((part) => {
    const [field, dir] = part.split(':') as [string, 'asc' | 'desc'];
    return { [patientSortMap[field]!]: dir } as Prisma.PatientOrderByWithRelationInput;
  }), { id: 'desc' }];
}

patientsRouter.get('/', validateQuery(patientListQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const query = res.locals.validatedQuery as z.infer<typeof patientListQuery>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const textIds = query.q ? await accentInsensitiveIds(tx, 'patients', ['full_name', 'document_id'], query.q) : [];
    const numeric = query.q ? await numericIdMatches(tx, 'patients', query.q) : null;
    const filters: Prisma.PatientWhereInput = {
      ...(query.archived === 'all' ? {} : { archivedAt: query.archived === 'true' ? { not: null } : null }),
      ...(query.branchId ? { primaryBranchId: query.branchId } : {}),
      ...(query.responsibleUserId ? { responsibleUserId: query.responsibleUserId } : {}),
      ...dateFilters(query),
      ...(query.q ? (numeric?.exact ? idIn(numeric.ids) : { OR: [
        idIn(textIds),
        { phone: { contains: query.q } },
        ...(numeric ? [idIn(numeric.ids)] : []),
      ] }) : {}),
    };
    const custom = await customFilter(tx, 'patient', query.cp_key, query.cp_value);
    const where = await patientWhere(tx, tenant, custom ? { AND: [filters, { customValues: custom }] } : filters);
    const page = await paginate(query, (args) => tx.patient.findMany({
      where,
      orderBy: patientOrder(query.sort),
      take: args.take,
      skip: args.skip,
      ...(args.cursor ? { cursor: { organizationId_id: { organizationId: tenant.organizationId, id: args.cursor } } } : {}),
      include: {
        conditions: { where: { isPrimary: true, isActive: true }, take: 1, include: { condition: { select: { name: true } } } },
        _count: { select: { treatments: true } },
      },
    }), () => tx.patient.count({ where }));
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.list' });
    return {
      ...page,
      data: page.data.map(({ conditions, _count, ...patient }) => ({
        ...patient,
        primaryConditionName: conditions[0]?.condition.name ?? null,
        treatmentsCount: _count.treatments,
      })),
    };
  });
  res.json(result);
});

patientsRouter.post('/check-duplicates', validateBody(duplicateCheck), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const input = req.body as z.infer<typeof duplicateCheck>;
  const fields = await withTenant(tenant.organizationId, async (tx) => {
    const found = await findDuplicateFields(tx, tenant.organizationId, input);
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.duplicates_check' });
    return found;
  });
  res.json({ fields });
});

patientsRouter.post('/', validateBody(patientCreate), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const input = req.body as z.infer<typeof patientCreate>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await canAccessBranch(tx, tenant, input.primaryBranchId)) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
    await assertResponsibleMember(tx, tenant.organizationId, input.responsibleUserId);
    await assertCourierMember(tx, tenant.organizationId, input.courierUserId);
    assertNoDuplicates(await findDuplicateFields(tx, tenant.organizationId, input));
    const { birthDate, customValues, ...rest } = input;
    const resolvedValues = await resolveCustomValues(tx, 'patient', customValues, {}, 'create');
    const patient = await tx.patient.create({
      data: {
        ...nonEmpty(rest),
        ...(resolvedValues ? { customValues: resolvedValues } : {}),
        ...(birthDate !== undefined ? { birthDate: birthDate ? new Date(birthDate + 'T00:00:00.000Z') : null } : {}),
        organizationId: tenant.organizationId,
        createdBy: tenant.userId,
      } as Prisma.PatientUncheckedCreateInput,
    });
    await tx.activity.create({
      data: { organizationId: tenant.organizationId, patientId: patient.id, type: 'patient_created', body: '', authorId: tenant.userId },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.create', subjectId: patient.id });
    return { patient };
  });
  res.status(201).json(result);
});

patientsRouter.get('/:id', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const patient = await withTenant(tenant.organizationId, async (tx) => {
    const row = await findAccessiblePatient(tx, tenant, id);
    if (!row) return null;
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.read', subjectId: id });
    // La condición principal acompaña al paciente en las fichas; se resuelve
    // aquí para no pedir la lista completa solo por un nombre.
    const primary = await tx.patientCondition.findFirst({
      where: { organizationId: tenant.organizationId, patientId: id, isActive: true, isPrimary: true },
      orderBy: { createdAt: 'asc' },
      select: { condition: { select: { name: true } } },
    });
    const courier = row.courierUserId
      ? await tx.user.findUnique({ where: { id: row.courierUserId }, select: { name: true } })
      : null;
    return {
      ...row,
      primaryConditionName: primary?.condition.name ?? null,
      courierName: courier?.name ?? null,
      lastCourierDelivery: await lastCourierDelivery(tx, tenant.organizationId, id),
    };
  });
  if (!patient) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
  res.json(patient);
});

patientsRouter.patch('/:id', validateParams(patientParams), validateBody(patientPatch), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const input = req.body as z.infer<typeof patientPatch>;
  const patient = await withTenant(tenant.organizationId, async (tx) => {
    const existing = await findAccessiblePatient(tx, tenant, id, { archivedAt: null });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    if (input.primaryBranchId && !await canAccessBranch(tx, tenant, input.primaryBranchId)) {
      throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
    }
    await assertResponsibleMember(tx, tenant.organizationId, input.responsibleUserId);
    await assertCourierMember(tx, tenant.organizationId, input.courierUserId);
    assertNoDuplicates(await findDuplicateFields(tx, tenant.organizationId, {
      documentId: input.documentId && input.documentId !== existing.documentId ? input.documentId : undefined,
      phone: input.phone && input.phone !== existing.phone ? input.phone : undefined,
    }, id));
    const { birthDate, customValues, ...rest } = input;
    const resolvedValues = await resolveCustomValues(tx, 'patient', customValues, existing.customValues, 'patch');
    const updated = await tx.patient.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: {
        ...nonEmpty(rest),
        ...(resolvedValues ? { customValues: resolvedValues } : {}),
        ...(birthDate !== undefined ? { birthDate: birthDate ? new Date(birthDate + 'T00:00:00.000Z') : null } : {}),
      } as Prisma.PatientUncheckedUpdateInput,
    });
    const changes = await patientChanges(tx, existing, updated);
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: id,
        type: 'patient_updated',
        body: summarizeChanges(changes),
        metadata: { fields: Object.keys(input), changes },
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.update', subjectId: id });
    return updated;
  });
  res.json(patient);
});

patientsRouter.post('/:id/archive', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:archive');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const patient = await withTenant(tenant.organizationId, async (tx) => {
    const existing = await findAccessiblePatient(tx, tenant, id, { archivedAt: null });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const archived = await tx.patient.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: { archivedAt: new Date() },
    });
    await tx.activity.create({
      data: { organizationId: tenant.organizationId, patientId: id, type: 'patient_archived', body: '', authorId: tenant.userId },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.archive', subjectId: id });
    return archived;
  });
  res.json(patient);
});

patientsRouter.post('/:id/restore', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:archive');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const patient = await withTenant(tenant.organizationId, async (tx) => {
    const existing = await findAccessiblePatient(tx, tenant, id, { archivedAt: { not: null } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const restored = await tx.patient.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: { archivedAt: null },
    });
    await tx.activity.create({
      data: { organizationId: tenant.organizationId, patientId: id, type: 'patient_restored', body: '', authorId: tenant.userId },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.restore', subjectId: id });
    return restored;
  });
  res.json(patient);
});

/**
 * Borrado definitivo. Cuidadores, consentimientos, médicos, condiciones, actividad, tareas y avisos
 * se van en cascada; los tratamientos y traspasos (registros clínicos) lo bloquean.
 */
patientsRouter.delete('/:id/permanent', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:archive');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  try {
    await withTenant(tenant.organizationId, async (tx) => {
      const existing = await findAccessiblePatient(tx, tenant, id);
      if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const [treatments, transfers] = await Promise.all([
        tx.treatment.count({ where: { patientId: id } }),
        tx.patientTransfer.count({ where: { patientId: id } }),
      ]);
      const parts = [
        treatments ? `${treatments} ${treatments === 1 ? 'tratamiento' : 'tratamientos'}` : null,
        transfers ? `${transfers} ${transfers === 1 ? 'traspaso' : 'traspasos'}` : null,
      ].filter((part): part is string => part !== null);
      if (parts.length) {
        throw new ApiError(409, 'PATIENT_IN_USE', `No se puede borrar: tiene registros relacionados (${parts.join(', ')}). Archívalo o bórralos primero.`);
      }
      await tx.patient.delete({ where: { organizationId_id: { organizationId: tenant.organizationId, id } } });
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.purge', subjectId: id });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2003' || error.code === 'P2014')) {
      throw new ApiError(409, 'PATIENT_IN_USE', 'No se puede borrar: tiene registros relacionados. Archívalo o bórralos primero.');
    }
    throw error;
  }
  res.status(204).end();
});

patientsRouter.get('/:id/caregivers', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    return tx.patientCaregiver.findMany({ where: { patientId: id }, orderBy: { id: 'asc' } });
  });
  res.json({ data });
});

patientsRouter.post('/:id/caregivers', validateParams(patientParams), validateBody(caregiverInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const input = req.body as z.infer<typeof caregiverInput>;
  const caregiver = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const created = await tx.patientCaregiver.create({
      data: {
        ...nonEmpty(input),
        organizationId: tenant.organizationId,
        patientId: id,
      } as Prisma.PatientCaregiverUncheckedCreateInput,
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.caregiver.create', subjectId: id });
    return created;
  });
  res.status(201).json(caregiver);
});

patientsRouter.patch('/:id/caregivers/:caregiverId', validateParams(caregiverParams), validateBody(caregiverPatch), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id, caregiverId } = res.locals.validatedParams as z.infer<typeof caregiverParams>;
  const input = req.body as z.infer<typeof caregiverPatch>;
  const caregiver = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const exists = await tx.patientCaregiver.findFirst({ where: { id: caregiverId, patientId: id } });
    if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Caregiver not found');
    const updated = await tx.patientCaregiver.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id: caregiverId } },
      data: nonEmpty(input) as Prisma.PatientCaregiverUncheckedUpdateInput,
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.caregiver.update', subjectId: id });
    return updated;
  });
  res.json(caregiver);
});

patientsRouter.delete('/:id/caregivers/:caregiverId', validateParams(caregiverParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id, caregiverId } = res.locals.validatedParams as z.infer<typeof caregiverParams>;
  await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const exists = await tx.patientCaregiver.findFirst({ where: { id: caregiverId, patientId: id } });
    if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Caregiver not found');
    await tx.patientCaregiver.delete({ where: { organizationId_id: { organizationId: tenant.organizationId, id: caregiverId } } });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.caregiver.delete', subjectId: id });
  });
  res.status(204).end();
});

/** Un consentimiento sin la ruta interna del archivo: el cliente solo sabe si hay evidencia adjunta. */
function presentConsent<T extends { evidenceFilePath: string | null }>({ evidenceFilePath, ...rest }: T) {
  return { ...rest, hasEvidenceFile: Boolean(evidenceFilePath) };
}

/**
 * El consentimiento llega como JSON o como formulario multipart (con la evidencia adjunta).
 * En el segundo caso los campos son texto: se convierten y, si no son válidos, se borra el archivo ya subido.
 */
function normalizeConsentBody(req: Request, _res: Response, next: NextFunction) {
  const body = req.body as Record<string, unknown> | undefined;
  if (body) {
    if (typeof body.granted === 'string') body.granted = body.granted === 'true';
    for (const key of ['evidence', 'treatmentId', 'validUntil', 'paymentMethod']) if (body[key] === '') delete body[key];
  }
  if (req.file && req.tenant && !consentInput.safeParse(body).success) {
    void removeStoredFile(consentEvidenceRelativePath(req.tenant.organizationId, req.file.filename));
  }
  next();
}

patientsRouter.post('/:id/consent', validateParams(patientParams), consentEvidenceUpload, normalizeConsentBody, validateBody(consentInput), async (req, res) => {
  const tenant = req.tenant!;
  const file = req.file;
  try {
    requirePermission(tenant.permissions, 'patients:write');
    const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
    const input = req.body as z.infer<typeof consentInput>;
    const consent = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      if (input.treatmentId && !await tx.treatment.findFirst({ where: { id: input.treatmentId, patientId: id, status: 'active' }, select: { id: true } })) {
        throw new ApiError(400, 'INVALID_TREATMENT', 'Elige un tratamiento activo del paciente');
      }
      const recorded = await tx.patientConsent.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: id,
          granted: input.granted,
          channel: input.channel,
          ...(input.evidence !== undefined ? { evidence: input.evidence } : {}),
          ...(input.treatmentId ? { treatmentId: input.treatmentId } : {}),
          ...(input.validUntil ? { validUntil: new Date(`${input.validUntil}T00:00:00.000Z`) } : {}),
          ...(input.paymentMethod ? { paymentMethod: input.paymentMethod } : {}),
          ...(file ? {
            evidenceFileName: file.originalname.slice(0, 255),
            evidenceFileType: file.mimetype,
            evidenceFileSize: file.size,
            evidenceFilePath: consentEvidenceRelativePath(tenant.organizationId, file.filename),
          } : {}),
          recordedBy: tenant.userId,
        },
      });
      await tx.patient.update({
        where: { organizationId_id: { organizationId: tenant.organizationId, id } },
        data: { reminderConsent: input.granted, reminderConsentAt: input.granted ? recorded.recordedAt : null },
      });
      await tx.activity.create({
        data: { organizationId: tenant.organizationId, patientId: id, type: 'consent_recorded', body: '', authorId: tenant.userId },
      });
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.consent.record', subjectId: id });
      return recorded;
    });
    res.status(201).json(presentConsent(consent));
  } catch (error) {
    if (file) await removeStoredFile(consentEvidenceRelativePath(tenant.organizationId, file.filename));
    throw error;
  }
});

patientsRouter.get('/:id/consents', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const rows = await tx.patientConsent.findMany({
      where: { patientId: id },
      orderBy: [{ recordedAt: 'desc' }, { id: 'desc' }],
      take: 20,
      include: { recorder: { select: { name: true } } },
    });
    const treatmentIds = [...new Set(rows.map((row) => row.treatmentId).filter((value): value is string => Boolean(value)))];
    const treatments = treatmentIds.length
      ? await tx.treatment.findMany({
        where: { id: { in: treatmentIds } },
        select: { id: true, name: true, medication: { select: { brandName: true, genericName: true, activeIngredient: true } } },
      })
      : [];
    const names = new Map(treatments.map((treatment) => [treatment.id, treatment.name || treatment.medication.brandName || treatment.medication.genericName || treatment.medication.activeIngredient || null]));
    return rows.map(({ recorder, ...row }) => ({
      ...presentConsent(row),
      recordedByName: recorder.name,
      treatmentName: row.treatmentId ? (names.get(row.treatmentId) ?? null) : null,
    }));
  });
  res.json({ data });
});

/** Un consentimiento de comunicación sin la ruta interna del archivo. */
function presentContactConsent({ evidenceFilePath, recorder, ...rest }: {
  evidenceFilePath: string | null;
  recorder: { name: string };
  id: string;
  channel: string;
  paymentMethod: string | null;
  evidence: string | null;
  evidenceFileName: string | null;
  recordedAt: Date;
}) {
  return {
    id: rest.id,
    channel: rest.channel,
    paymentMethod: rest.paymentMethod,
    evidence: rest.evidence,
    evidenceFileName: rest.evidenceFileName,
    hasEvidenceFile: Boolean(evidenceFilePath),
    recordedAt: rest.recordedAt,
    recordedByName: recorder.name,
  };
}

const contactConsentInclude = { recorder: { select: { name: true } } } as const;

/** Igual que el consentimiento de tratamiento: llega como JSON o como formulario multipart con la evidencia adjunta. */
function normalizeContactConsentBody(req: Request, _res: Response, next: NextFunction) {
  const body = req.body as Record<string, unknown> | undefined;
  if (body) {
    if (typeof body.removeEvidenceFile === 'string') body.removeEvidenceFile = body.removeEvidenceFile === 'true';
    for (const key of ['evidence', 'paymentMethod']) if (body[key] === '') delete body[key];
  }
  if (req.file && req.tenant && !contactConsentInput.safeParse(body).success) {
    void removeStoredFile(consentEvidenceRelativePath(req.tenant.organizationId, req.file.filename));
  }
  next();
}

patientsRouter.get('/:id/contact-consents', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const rows = await tx.patientContactConsent.findMany({
      where: { patientId: id },
      orderBy: [{ recordedAt: 'asc' }, { id: 'asc' }],
      include: contactConsentInclude,
    });
    return rows.map(presentContactConsent);
  });
  res.json({ data });
});

/** Registra el consentimiento de un canal; si el canal ya tenía uno, lo actualiza. */
patientsRouter.post('/:id/contact-consents', validateParams(patientParams), consentEvidenceUpload, normalizeContactConsentBody, validateBody(contactConsentInput), async (req, res) => {
  const tenant = req.tenant!;
  const file = req.file;
  try {
    requirePermission(tenant.permissions, 'patients:write');
    const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
    const input = req.body as z.infer<typeof contactConsentInput>;
    const replaced: { path: string | null } = { path: null };
    const result = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const existing = await tx.patientContactConsent.findFirst({ where: { patientId: id, channel: input.channel } });
      const keepsEvidence = Boolean(file) || (Boolean(existing?.evidenceFilePath) && !input.removeEvidenceFile);
      if (!keepsEvidence) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'La evidencia del consentimiento es obligatoria', { evidence_file: 'Obligatorio' });
      }
      if (file || input.removeEvidenceFile) replaced.path = existing?.evidenceFilePath ?? null;
      const fields = {
        paymentMethod: input.paymentMethod ?? null,
        evidence: input.evidence ?? null,
        recordedBy: tenant.userId,
        recordedAt: new Date(),
        ...(file
          ? {
            evidenceFileName: file.originalname.slice(0, 255),
            evidenceFileType: file.mimetype,
            evidenceFileSize: file.size,
            evidenceFilePath: consentEvidenceRelativePath(tenant.organizationId, file.filename),
          }
          : input.removeEvidenceFile
            ? { evidenceFileName: null, evidenceFileType: null, evidenceFileSize: null, evidenceFilePath: null }
            : {}),
      };
      const saved = existing
        ? await tx.patientContactConsent.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: existing.id } },
          data: fields,
          include: contactConsentInclude,
        })
        : await tx.patientContactConsent.create({
          data: { organizationId: tenant.organizationId, patientId: id, channel: input.channel, ...fields },
          include: contactConsentInclude,
        });
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: id,
          type: 'consent_recorded',
          body: `Consentimiento de comunicación (${input.channel})`,
          authorId: tenant.userId,
        },
      });
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.contact_consent.record', subjectId: id });
      return { saved, created: !existing };
    });
    if (replaced.path) await removeStoredFile(replaced.path);
    res.status(result.created ? 201 : 200).json(presentContactConsent(result.saved));
  } catch (error) {
    if (file) await removeStoredFile(consentEvidenceRelativePath(tenant.organizationId, file.filename));
    throw error;
  }
});

patientsRouter.delete('/:id/contact-consents/:consentId', validateParams(consentParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id, consentId } = res.locals.validatedParams as z.infer<typeof consentParams>;
  const removedPath = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const existing = await tx.patientContactConsent.findFirst({ where: { id: consentId, patientId: id } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Consent not found');
    await tx.patientContactConsent.delete({ where: { organizationId_id: { organizationId: tenant.organizationId, id: consentId } } });
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: id,
        type: 'consent_recorded',
        body: `Consentimiento de comunicación retirado (${existing.channel})`,
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.contact_consent.remove', subjectId: id });
    return existing.evidenceFilePath;
  });
  if (removedPath) await removeStoredFile(removedPath);
  res.status(204).end();
});

patientsRouter.get('/:id/contact-consents/:consentId/evidence', validateParams(consentParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id, consentId } = res.locals.validatedParams as z.infer<typeof consentParams>;
  const consent = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    return tx.patientContactConsent.findFirst({ where: { id: consentId, patientId: id } });
  });
  if (!consent?.evidenceFilePath) throw new ApiError(404, 'NOT_FOUND', 'Evidence not found');
  res.setHeader('Content-Type', consent.evidenceFileType ?? 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(consent.evidenceFileName ?? 'evidencia')}`);
  res.sendFile(consentEvidenceAbsolutePath(consent.evidenceFilePath));
});

patientsRouter.get('/:id/consents/:consentId/evidence', validateParams(consentParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id, consentId } = res.locals.validatedParams as z.infer<typeof consentParams>;
  const consent = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    return tx.patientConsent.findFirst({ where: { id: consentId, patientId: id } });
  });
  if (!consent?.evidenceFilePath) throw new ApiError(404, 'NOT_FOUND', 'Evidence not found');
  res.setHeader('Content-Type', consent.evidenceFileType ?? 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(consent.evidenceFileName ?? 'evidencia')}`);
  res.sendFile(consentEvidenceAbsolutePath(consent.evidenceFilePath));
});

// --- Patient doctors (many-to-many, history-preserving via isActive) -------------

patientsRouter.get('/:id/doctors', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    return tx.patientDoctor.findMany({
      where: { patientId: id, isActive: true },
      orderBy: [{ isPrimary: 'desc' }, { startedAt: 'desc' }],
      include: {
        doctor: {
          select: {
            id: true, firstName: true, lastName: true, phone: true, licenseNumber: true,
            specialties: { include: { specialty: { select: { id: true, name: true } } } },
            medicalCenters: { where: { isActive: true }, include: { medicalCenter: { select: { id: true, name: true } } } },
          },
        },
      },
    });
  });
  res.json({ data });
});

patientsRouter.post('/:id/doctors', validateParams(patientParams), validateBody(patientDoctorInput), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'patients:write');
    const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
    const input = req.body as z.infer<typeof patientDoctorInput>;
    const link = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const doctor = await tx.doctor.findUnique({ where: { id: input.doctorId } });
      if (!doctor) throw new ApiError(404, 'DOCTOR_NOT_FOUND', 'Médico no encontrado.');
      if (input.isPrimary) {
        await tx.patientDoctor.updateMany({
          where: { organizationId: tenant.organizationId, patientId: id, isActive: true, isPrimary: true },
          data: { isPrimary: false },
        });
      }
      let created;
      try {
        created = await tx.patientDoctor.create({
          data: {
            organizationId: tenant.organizationId, patientId: id, doctorId: input.doctorId, isPrimary: input.isPrimary,
            ...(input.notes !== undefined ? { notes: input.notes } : {}),
          } as Prisma.PatientDoctorUncheckedCreateInput,
        });
      } catch (error) {
        if (isUniqueConflict(error)) throw new ApiError(409, 'DOCTOR_ALREADY_LINKED', 'El médico ya está asociado activamente a este paciente.');
        throw error;
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.doctor.add', subjectId: id, metadata: { doctorId: input.doctorId } });
      return created;
    });
    res.status(201).json(link);
  } catch (error) {
    next(error);
  }
});

patientsRouter.patch('/:id/doctors/:doctorId', validateParams(patientDoctorParams), validateBody(patientDoctorPatch), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'patients:write');
    const { id, doctorId } = res.locals.validatedParams as z.infer<typeof patientDoctorParams>;
    const input = req.body as z.infer<typeof patientDoctorPatch>;
    const link = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const existing = await tx.patientDoctor.findFirst({ where: { patientId: id, doctorId, isActive: true } });
      if (!existing) throw new ApiError(404, 'NOT_FOUND', 'El paciente no tiene un vínculo activo con este médico.');
      if (input.isPrimary) {
        await tx.patientDoctor.updateMany({
          where: { organizationId: tenant.organizationId, patientId: id, isActive: true, isPrimary: true, NOT: { id: existing.id } },
          data: { isPrimary: false },
        });
      }
      const { isActive, ...rest } = input;
      let updated;
      try {
        updated = await tx.patientDoctor.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: existing.id } },
          data: {
            ...nonEmpty(rest),
            ...(isActive !== undefined ? { isActive, endedAt: isActive ? null : new Date() } : {}),
          } as Prisma.PatientDoctorUncheckedUpdateInput,
        });
      } catch (error) {
        if (isUniqueConflict(error)) throw new ApiError(409, 'DOCTOR_ALREADY_LINKED', 'El médico ya está asociado activamente a este paciente.');
        throw error;
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.doctor.update', subjectId: id, metadata: { doctorId } });
      return updated;
    });
    res.json(link);
  } catch (error) {
    next(error);
  }
});

// --- Patient health conditions (many-to-many, history-preserving via isActive) ---

patientsRouter.get('/:id/conditions', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    return tx.patientCondition.findMany({
      where: { patientId: id, isActive: true },
      orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
      include: { condition: { select: { id: true, name: true } } },
    });
  });
  res.json({ data });
});

patientsRouter.post('/:id/conditions', validateParams(patientParams), validateBody(patientConditionInput), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'patients:write');
    const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
    const input = req.body as z.infer<typeof patientConditionInput>;
    const link = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const condition = await tx.healthCondition.findUnique({ where: { id: input.healthConditionId } });
      if (!condition) throw new ApiError(404, 'CONDITION_NOT_FOUND', 'Condición de salud no encontrada.');
      if (input.isPrimary) {
        await tx.patientCondition.updateMany({
          where: { organizationId: tenant.organizationId, patientId: id, isActive: true, isPrimary: true },
          data: { isPrimary: false },
        });
      }
      let created;
      try {
        created = await tx.patientCondition.create({
          data: {
            organizationId: tenant.organizationId, patientId: id, healthConditionId: input.healthConditionId,
            status: input.status, recordedBy: tenant.userId, isPrimary: input.isPrimary,
            ...(input.diagnosedOn !== undefined ? { diagnosedOn: input.diagnosedOn ? new Date(`${input.diagnosedOn}T00:00:00.000Z`) : null } : {}),
            ...(input.notes !== undefined ? { notes: input.notes } : {}),
          } as Prisma.PatientConditionUncheckedCreateInput,
        });
      } catch (error) {
        if (isUniqueConflict(error)) throw new ApiError(409, 'CONDITION_ALREADY_LINKED', 'Esta condición ya está registrada activamente para el paciente.');
        throw error;
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.condition.add', subjectId: id, metadata: { healthConditionId: input.healthConditionId } });
      return created;
    });
    res.status(201).json(link);
  } catch (error) {
    next(error);
  }
});

patientsRouter.patch('/:id/conditions/:conditionId', validateParams(patientConditionParams), validateBody(patientConditionPatch), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'patients:write');
    const { id, conditionId } = res.locals.validatedParams as z.infer<typeof patientConditionParams>;
    const input = req.body as z.infer<typeof patientConditionPatch>;
    const link = await withTenant(tenant.organizationId, async (tx) => {
      if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
      const existing = await tx.patientCondition.findFirst({ where: { patientId: id, healthConditionId: conditionId, isActive: true } });
      if (!existing) throw new ApiError(404, 'NOT_FOUND', 'El paciente no tiene esta condición registrada activamente.');
      if (input.isPrimary) {
        await tx.patientCondition.updateMany({
          where: { organizationId: tenant.organizationId, patientId: id, isActive: true, isPrimary: true, NOT: { id: existing.id } },
          data: { isPrimary: false },
        });
      }
      const { diagnosedOn, ...rest } = input;
      let updated;
      try {
        updated = await tx.patientCondition.update({
          where: { organizationId_id: { organizationId: tenant.organizationId, id: existing.id } },
          data: {
            ...nonEmpty(rest),
            ...(diagnosedOn !== undefined ? { diagnosedOn: diagnosedOn ? new Date(`${diagnosedOn}T00:00:00.000Z`) : null } : {}),
          } as Prisma.PatientConditionUncheckedUpdateInput,
        });
      } catch (error) {
        if (isUniqueConflict(error)) throw new ApiError(409, 'CONDITION_ALREADY_LINKED', 'Esta condición ya está registrada activamente para el paciente.');
        throw error;
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.condition.update', subjectId: id, metadata: { healthConditionId: conditionId } });
      return updated;
    });
    res.json(link);
  } catch (error) {
    next(error);
  }
});

patientsRouter.get('/:id/activities', validateParams(patientParams), validateQuery(activityListQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const query = res.locals.validatedQuery as z.infer<typeof activityListQuery>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const where = { patientId: id, ...(query.treatment_id ? { treatmentId: query.treatment_id } : {}), ...(query.type ? { type: query.type } : {}) };
    // `page`/`rows` pagina por posición (con total); `cursor` mantiene el modo anterior.
    const result = await paginate(
      query,
      ({ take, skip, cursor }) => tx.activity.findMany({
        where,
        include: { author: { select: { id: true, name: true } } },
        orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
        take,
        skip,
        ...(cursor ? { cursor: { organizationId_id: { organizationId: tenant.organizationId, id: cursor } } } : {}),
      }),
      () => tx.activity.count({ where }),
    );
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.activities.read', subjectId: id });
    return result;
  });
  res.json(result);
});

patientsRouter.post('/:id/activities', validateParams(patientParams), validateBody(activityInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const input = req.body as z.infer<typeof activityInput>;
  const activity = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    if (input.treatmentId && !await tx.treatment.findFirst({ where: { id: input.treatmentId, patientId: id }, select: { id: true } })) {
      throw new ApiError(400, 'INVALID_TREATMENT', 'The treatment does not belong to this patient');
    }
    const created = await tx.activity.create({
      data: {
        organizationId: tenant.organizationId, patientId: id, authorId: tenant.userId, type: input.type, body: input.body, metadata: input.metadata as Prisma.InputJsonObject,
        ...(input.occurredOn ? { occurredAt: new Date(`${input.occurredOn}T12:00:00.000Z`) } : {}),
        ...(input.treatmentId ? { treatmentId: input.treatmentId } : {}),
      },
      include: { author: { select: { id: true, name: true } } },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.activity.create', subjectId: id });
    return created;
  });
  res.status(201).json(activity);
});

// --- Patient transfers (block 2) -------------------------------------------------
//
// Business rules decided here (no ambiguity left for later blocks):
// 1. "Current branch of the patient": `Patient.primaryBranchId` is the field that
//    represents it. Individual treatments carry their own `branchId` which can, in
//    practice, differ from the patient's primaryBranchId; the transfer therefore
//    moves BOTH the patient's primaryBranchId AND the branchId of every treatment
//    (and its open cycles) included in the transfer, so they stay consistent.
// 2. Transferable treatments by default (when `treatment_ids` is omitted): every
//    treatment belonging to the patient, in the FROM branch, with status 'active'.
//    Paused/finished treatments are left behind untouched — the pharmacy keeps no
//    obligation to deliver on them, so moving their branch has no operational
//    meaning. When `treatment_ids` is given explicitly, each id must still satisfy
//    the same two conditions (belongs to the patient, is in the FROM branch) and
//    additionally must have status 'active'; otherwise 400 INVALID_TREATMENT.
// 3. "Open cycle" for the cycles-moved count: RefillCycle rows with closedAt IS
//    NULL for that treatment (mirrors `openCycleFor` in treatments/router.ts).
// 4. Stock-out definition: MedicationStockMark.level === 'out_of_stock' for that
//    medication in the destination branch. A medication with NO stock mark at all
//    in the destination is treated as unknown/in-stock (no warning) — pharmacies
//    only mark medications when they actively know the state; absence of a row is
//    not evidence of a stock-out.
const transferIdempotencyKey = (req: Request): string | null => {
  const raw = req.header('idempotency-key')?.trim();
  if (!raw) return null;
  if (raw.length > 200) throw new ApiError(400, 'INVALID_IDEMPOTENCY_KEY', 'Idempotency-Key must be at most 200 characters');
  return raw;
};

type TransferTx = Prisma.TransactionClient;

async function medicationNameOf(tx: TransferTx, medicationId: string) {
  const medication = await tx.medication.findFirst({ where: { id: medicationId }, select: { brandName: true, genericName: true, activeIngredient: true, presentation: true } });
  return medication?.brandName ?? medication?.genericName ?? medication?.activeIngredient ?? medication?.presentation ?? medicationId;
}

function presentTransfer(transfer: Prisma.PatientTransferGetPayload<object>, idempotentReplay: boolean) {
  return {
    id: transfer.id,
    patient_id: transfer.patientId,
    from_branch_id: transfer.fromBranchId,
    to_branch_id: transfer.toBranchId,
    reason: transfer.reason,
    treatments_count: transfer.treatmentsCount,
    cycles_count: transfer.cyclesCount,
    created_at: transfer.createdAt,
    idempotent_replay: idempotentReplay,
    warnings: [] as Array<{ code: string; medication_id: string; medication_name: string; branch_id: string }>,
  };
}

patientsRouter.post('/:id/transfers', validateParams(patientParams), validateBody(transferInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patient:transfer');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const input = req.body as z.infer<typeof transferInput>;
  const key = transferIdempotencyKey(req);

  const result = await withTenant(tenant.organizationId, async (tx) => {
    const patient = await findAccessiblePatient(tx, tenant, id, { archivedAt: null });
    if (!patient) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const fromBranchId = patient.primaryBranchId;

    // Idempotency: runs BEFORE the branch/treatment checks below because a replay
    // sees the post-transfer state (patient already in the destination branch,
    // treatments already moved), which those checks would reject. Compares the
    // request to the stored transfer; 409 if the key was used for a different one.
    if (key) {
      const existing = await tx.patientTransfer.findFirst({ where: { idempotencyKey: key } });
      if (existing) {
        const existingLines = await tx.patientTransferTreatment.findMany({ where: { patientTransferId: existing.id }, select: { treatmentId: true } });
        const sameOperation = existing.patientId === id
          && existing.toBranchId === input.to_branch_id
          && existing.reason === input.reason
          && (!input.treatment_ids || JSON.stringify(existingLines.map((l) => l.treatmentId).sort()) === JSON.stringify([...input.treatment_ids].sort()));
        if (!sameOperation) {
          throw new ApiError(409, 'IDEMPOTENCY_CONFLICT', 'Idempotency-Key was already used for a different transfer');
        }
        return { transfer: existing, idempotentReplay: true, warnings: [] as ReturnType<typeof presentTransfer>['warnings'] };
      }
    }

    const toBranch = await tx.branch.findFirst({ where: { id: input.to_branch_id, organizationId: tenant.organizationId } });
    if (!toBranch) throw new ApiError(404, 'NOT_FOUND', 'Destination branch not found');
    if (toBranch.archivedAt) throw new ApiError(409, 'BRANCH_ARCHIVED', 'Destination branch is archived');
    if (toBranch.id === fromBranchId) throw new ApiError(400, 'SAME_BRANCH', 'Destination branch must differ from the current branch');

    // Authorization scope: owner/admin may move between any two branches of the
    // organization. Any other role must have branch-membership access to BOTH the
    // origin and the destination branch (accessibleBranchIds === null means
    // owner/admin and is handled above by role; for everyone else we check both ids
    // are in their accessible set) — a pharmacist who only works at branch A cannot
    // pull a patient into, or push one out of, a branch they have no membership in.
    const accessible = await accessibleBranchIds(tx, tenant);
    if (accessible !== null) {
      if (!accessible.includes(fromBranchId) || !accessible.includes(toBranch.id)) {
        throw new ApiError(403, 'FORBIDDEN', 'You do not have access to the origin or destination branch');
      }
    }

    // Resolve transferable treatments (rule #2 above).
    const candidates = await tx.treatment.findMany({
      where: {
        patientId: id,
        branchId: fromBranchId,
        ...(input.treatment_ids ? { id: { in: input.treatment_ids } } : { status: 'active' }),
      },
    });
    if (input.treatment_ids) {
      if (candidates.length !== input.treatment_ids.length) {
        throw new ApiError(400, 'INVALID_TREATMENT', 'One or more treatment_ids do not belong to this patient in the current branch');
      }
      const notActive = candidates.filter((t) => t.status !== 'active');
      if (notActive.length > 0) {
        throw new ApiError(400, 'INVALID_TREATMENT', 'Only active treatments can be transferred');
      }
    }
    const treatmentIds = candidates.map((t) => t.id);

    const openCycles = treatmentIds.length
      ? await tx.refillCycle.findMany({ where: { treatmentId: { in: treatmentIds }, closedAt: null } })
      : [];
    const cyclesByTreatment = new Map<string, number>();
    for (const cycle of openCycles) {
      cyclesByTreatment.set(cycle.treatmentId, (cyclesByTreatment.get(cycle.treatmentId) ?? 0) + 1);
    }
    const cyclesCount = openCycles.length;

    // Stock-out warning on destination (rule #4 above). Skipped entirely when the
    // caller already confirmed it for this exact idempotent retry.
    if (!input.confirm_stock_warning && treatmentIds.length > 0) {
      const medicationIds = [...new Set(candidates.map((t) => t.medicationId))];
      const marks = await tx.medicationStockMark.findMany({
        where: { organizationId: tenant.organizationId, branchId: toBranch.id, medicationId: { in: medicationIds }, level: 'out_of_stock' },
      });
      if (marks.length > 0) {
        const warnings = await Promise.all(marks.map(async (mark) => ({
          code: 'STOCK_OUT_OF_STOCK_DEST',
          medication_id: mark.medicationId,
          medication_name: await medicationNameOf(tx, mark.medicationId),
          branch_id: toBranch.id,
        })));
        return { transfer: null, idempotentReplay: false, warnings };
      }
    }

    // Execute the actual transfer.
    if (treatmentIds.length > 0) {
      await tx.treatment.updateMany({ where: { id: { in: treatmentIds } }, data: { branchId: toBranch.id } });
      await tx.refillCycle.updateMany({ where: { treatmentId: { in: treatmentIds }, closedAt: null }, data: { branchId: toBranch.id, version: { increment: 1 } } });
    }
    await tx.patient.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: { primaryBranchId: toBranch.id },
    });

    const fromBranch = await tx.branch.findFirst({ where: { id: fromBranchId }, select: { name: true } });
    const created = await tx.patientTransfer.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: id,
        fromBranchId,
        toBranchId: toBranch.id,
        reason: input.reason,
        treatmentsCount: treatmentIds.length,
        cyclesCount,
        createdByUserId: tenant.userId,
        idempotencyKey: key,
        treatments: {
          create: treatmentIds.map((treatmentId) => ({
            organizationId: tenant.organizationId,
            treatmentId,
            cyclesMovedCount: cyclesByTreatment.get(treatmentId) ?? 0,
          })),
        },
      },
    });
    await tx.activity.create({
      data: {
        organizationId: tenant.organizationId,
        patientId: id,
        type: 'transfer',
        body: `Traspasado de ${fromBranch?.name ?? fromBranchId} a ${toBranch.name}: ${input.reason}`,
        metadata: {
          patient_transfer_id: created.id,
          from_branch_id: fromBranchId,
          to_branch_id: toBranch.id,
          treatments_count: treatmentIds.length,
          cycles_count: cyclesCount,
        },
        authorId: tenant.userId,
      },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.transfer', subjectId: id });
    return { transfer: created, idempotentReplay: false, warnings: [] as ReturnType<typeof presentTransfer>['warnings'] };
  });

  if (!result.transfer) {
    res.status(200).json({ completed: false, warnings: result.warnings });
    return;
  }
  const presented = presentTransfer(result.transfer, result.idempotentReplay);
  res.status(result.idempotentReplay ? 200 : 201).json({ ...presented, completed: true });
});

patientsRouter.get('/:id/transfers', validateParams(patientParams), validateQuery(patientTransferListQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const query = res.locals.validatedQuery as z.infer<typeof patientTransferListQuery>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const { page, rows, skip } = resolvePaging(query);
    const where: Prisma.PatientTransferWhereInput = { patientId: id };
    const [data, total] = await Promise.all([
      tx.patientTransfer.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: rows,
        skip,
        include: {
          fromBranch: { select: { id: true, name: true } },
          toBranch: { select: { id: true, name: true } },
          createdByUser: { select: { id: true, name: true } },
        },
      }),
      tx.patientTransfer.count({ where }),
    ]);
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.transfers.read', subjectId: id });
    return {
      data: data.map((row) => ({
        id: row.id,
        numeric_id: row.numericId,
        occurred_at: row.createdAt,
        from_branch: { id: row.fromBranch.id, name: row.fromBranch.name },
        to_branch: { id: row.toBranch.id, name: row.toBranch.name },
        reason: row.reason,
        treatments_count: row.treatmentsCount,
        cycles_count: row.cyclesCount,
        created_by: { id: row.createdByUser.id, name: row.createdByUser.name },
      })),
      total,
      page,
      rows,
    };
  });
  res.json(result);
});

/**
 * Duplicates the patient record only. Treatments, caregivers, consent, document
 * and phone are not copied: copying treatments would create duplicated refill
 * cycles, and a copied document or phone would trip duplicate detection.
 */
patientsRouter.post('/:id/duplicate', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const copy = await withTenant(tenant.organizationId, async (tx) => {
    const source = await findAccessiblePatient(tx, tenant, id);
    if (!source) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const created = await tx.patient.create({
      data: {
        organizationId: tenant.organizationId,
        createdBy: tenant.userId,
        primaryBranchId: source.primaryBranchId,
        fullName: `${source.fullName} (copia)`.slice(0, 160),
        birthDate: source.birthDate,
        addressDetails: source.addressDetails as Prisma.InputJsonValue | undefined,
        additionalAddresses: source.additionalAddresses as Prisma.InputJsonValue,
        preferredChannel: source.preferredChannel,
        careNotes: source.careNotes,
        responsibleUserId: source.responsibleUserId,
      } as Prisma.PatientUncheckedCreateInput,
    });
    await tx.activity.create({
      data: { organizationId: tenant.organizationId, patientId: created.id, type: 'patient_created', body: `Duplicado de ${source.fullName}`, authorId: tenant.userId },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.duplicate', subjectId: created.id, metadata: { sourceId: id } });
    return created;
  });
  res.status(201).json(copy);
});

const pauseInput = z.object({ paused: z.boolean(), reason: z.string().trim().max(500).nullable().optional() }).strict();

/** Pauses or resumes automatic notices for one patient. Pausing also cancels what was already waiting to go out. */
patientsRouter.patch('/:id/automation', validateParams(patientParams), validateBody(pauseInput), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const input = req.body as z.infer<typeof pauseInput>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const updated = await tx.patient.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id } },
      data: { automationPaused: input.paused, automationPausedReason: input.paused ? (input.reason ?? null) : null },
      select: { id: true, automationPaused: true, automationPausedReason: true },
    });
    const cancelled = input.paused
      ? (await tx.outboxMessage.updateMany({ where: { patientId: id, status: 'pending' }, data: { status: 'cancelled', cancelledAt: new Date(), lastError: 'automation_paused' } })).count
      : 0;
    await tx.activity.create({
      data: { organizationId: tenant.organizationId, patientId: id, type: 'patient_updated', body: input.paused ? 'Avisos automáticos pausados' : 'Avisos automáticos reanudados', metadata: { automation_paused: input.paused }, authorId: tenant.userId },
    });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: input.paused ? 'patient.automation.pause' : 'patient.automation.resume', subjectId: id, metadata: { cancelled } });
    return { ...updated, cancelled_messages: cancelled };
  });
  res.json(result);
});

const messagesQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: z.string().datetime().optional(),
}).strict();

/**
 * The conversation with a patient: automatic notices (with delivery state) and
 * their replies, newest first. Message text is sensitive, so it needs
 * `outbox:view` and every read is audited.
 */
patientsRouter.get('/:id/messages', validateParams(patientParams), validateQuery(messagesQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'outbox:view');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const query = res.locals.validatedQuery as z.infer<typeof messagesQuery>;
  const before = query.before ? new Date(query.before) : undefined;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const [sent, replies] = await Promise.all([
      tx.outboxMessage.findMany({
        where: { patientId: id, status: { notIn: ['dry_run'] }, ...(before ? { createdAt: { lt: before } } : {}) },
        include: { notice: true, template: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }, take: query.limit + 1,
      }),
      tx.whatsappInbound.findMany({
        where: { patientId: id, ...(before ? { receivedAt: { lt: before } } : {}) },
        orderBy: { receivedAt: 'desc' }, take: query.limit + 1,
      }),
    ]);
    const items = [
      ...sent.map((row) => ({
        kind: 'notice' as const, id: row.id, at: row.sentAt ?? row.createdAt, status: row.notice?.status ?? row.status, channel: row.channel,
        attempt: row.attemptNumber, template: row.template.name, error: row.lastError,
      })),
      ...replies.map((row) => ({ kind: 'reply' as const, id: row.id, at: row.receivedAt, channel: row.channel, text: row.text, button: row.buttonPayload })),
    ].sort((a, b) => b.at.getTime() - a.at.getTime());
    const hasMore = items.length > query.limit;
    const page = items.slice(0, query.limit);
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.messages.read', subjectId: id });
    return { data: page, next_before: hasMore ? page.at(-1)!.at.toISOString() : null };
  });
  res.json(result);
});

// --- Telegram: the patient links their own chat with the organization bot ---------------------

/**
 * Creates a single-use link (valid 7 days) that staff give to the patient.
 * Opening it in Telegram links that chat to this patient, so nobody can link a
 * chat on the patient behalf. The link is shown once; only its hash is kept.
 */
patientsRouter.post('/:id/telegram-link', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id, { archivedAt: null })) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const account = await tx.telegramAccount.findFirst();
    if (!account) throw new ApiError(409, 'NO_TELEGRAM_BOT', 'La organización no tiene un bot de Telegram conectado');
    const token = randomBytes(24).toString('base64url');
    const expiresAt = new Date(Date.now() + 7 * 86_400_000);
    await tx.telegramLinkToken.create({ data: { organizationId: tenant.organizationId, patientId: id, tokenHash: hashLinkToken(token), expiresAt, createdBy: tenant.userId } });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.telegram.link_created', subjectId: id });
    return { url: `https://t.me/${account.botUsername}?start=${token}`, expires_at: expiresAt };
  });
  res.status(201).json(result);
});

patientsRouter.get('/:id/telegram', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:read');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  const result = await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    const [account, link] = await Promise.all([tx.telegramAccount.findFirst({ select: { id: true } }), tx.telegramLink.findFirst({ where: { patientId: id } })]);
    return { bot_connected: Boolean(account), linked: Boolean(link), linked_at: link?.linkedAt ?? null };
  });
  res.json(result);
});

patientsRouter.delete('/:id/telegram', validateParams(patientParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'patients:write');
  const { id } = res.locals.validatedParams as z.infer<typeof patientParams>;
  await withTenant(tenant.organizationId, async (tx) => {
    if (!await findAccessiblePatient(tx, tenant, id)) throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
    await tx.telegramLink.deleteMany({ where: { patientId: id } });
    await tx.telegramLinkToken.deleteMany({ where: { patientId: id, usedAt: null } });
    await tx.outboxMessage.updateMany({ where: { patientId: id, channel: 'telegram', status: 'pending' }, data: { status: 'cancelled', cancelledAt: new Date(), lastError: 'telegram_unlinked' } });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'patient.telegram.unlinked', subjectId: id });
  });
  res.status(204).end();
});
