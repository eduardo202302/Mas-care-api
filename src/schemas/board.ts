import { z } from 'zod';
import { derivedStatuses } from '../domain/coverage.js';
import { boardColumns, refillCycleStatuses } from '../domain/cycleTransitions.js';
import { followUpChannels, followUpStates } from '../domain/cycleFollowUp.js';
import { pagingFields } from '../infra/pagination.js';

const isoDate = z.string().date();

/** One filter schema shared by the board, its columns and the table view. */
export const boardFilterFields = {
  branch_id: z.string().min(1).optional(),
  responsible_user_id: z.string().min(1).optional(),
  medication_id: z.string().min(1).optional(),
  derived_status: z.enum(derivedStatuses).optional(),
  q: z.string().trim().min(1).max(160).optional(),
  expected_from: isoDate.optional(),
  expected_to: isoDate.optional(),
  /** Todas las reposiciones salvo las de ese día de venta (filtro "Ayer": todo menos hoy). */
  expected_except: isoDate.optional(),
  /** Fecha de creación de la reposición (día local del usuario; `tz_offset` = minutos de `Date.getTimezoneOffset()`). */
  created_from: isoDate.optional(),
  created_to: isoDate.optional(),
  tz_offset: z.coerce.number().int().min(-840).max(840).optional(),
  /** Solo las reposiciones creadas por ese usuario. */
  created_by_user_id: z.string().min(1).optional(),
  closed_from: isoDate.optional(),
  closed_to: isoDate.optional(),
};

export const boardQuery = z.object(boardFilterFields).strict();

export const boardColumnsQuery = z.object({
  ...boardFilterFields,
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
}).strict();

/** Carriles del tablero: las columnas de estado y "created" (la etapa inicial "Creado"). */
export const boardColumnParams = z.object({ status: z.enum([...boardColumns, 'created']) });


export const cycleMoveInput = z.object({
  to_status: z.enum(refillCycleStatuses),
  /** Etapa de destino dentro de la columna; sin él, mover de columna deja la etapa por defecto y reordenar conserva la actual. */
  stage_id: z.string().min(1).nullable().optional(),
  after_id: z.string().min(1).nullable().optional(),
  before_id: z.string().min(1).nullable().optional(),
  expected_version: z.coerce.number().int().min(0),
  confirm_out_of_stock: z.boolean().optional(),
}).strict();

/** Cambio de estado desde el modal de seguimiento; los datos obligatorios dependen del estado destino (ver domain/cycleFollowUp). */
export const cycleFollowUpInput = z.object({
  to_state: z.enum(followUpStates),
  expected_version: z.coerce.number().int().min(0),
  channel: z.enum(followUpChannels).nullable().optional(),
  contact_name: z.string().trim().max(160).nullable().optional(),
  note: z.string().trim().max(2000).nullable().optional(),
  delivered_by: z.string().trim().max(160).nullable().optional(),
  delivered_on: isoDate.nullable().optional(),
  delivered_at: z.string().datetime().nullable().optional(),
  pickup_on: isoDate.nullable().optional(),
  pickup_at: z.string().datetime().nullable().optional(),
  picked_up_by: z.enum(['patient', 'caregiver', 'home_delivery', 'other']).nullable().optional(),
  /** Si el cliente retira o lo lleva el mensajero; viaja a los estados siguientes si ya está lleno. */
  delivery_type: z.enum(['cliente', 'mensajero']).nullable().optional(),
  pharmacy: z.string().trim().max(160).nullable().optional(),
  purchased_on: isoDate.nullable().optional(),
  quantity: z.number().positive().max(99999999.99).nullable().optional(),
  confirm_out_of_stock: z.boolean().optional(),
}).strict();

export const cycleExpectedOnInput = z.object({
  expected_on: isoDate,
  reason: z.string().trim().min(1).max(1000).optional(),
  expected_version: z.coerce.number().int().min(0),
}).strict();

/** Guarda (o descarta con `null`) el cambio de dosis pendiente de una reposición abierta. */
export const cyclePendingDoseInput = z.object({
  pending_dose_schedule: z.record(z.string(), z.string()).nullable(),
}).strict();

export const cyclePriorities = ['low', 'medium', 'high', 'urgent'] as const;
export const cycleTypes = ['regular', 'urgent', 'special'] as const;

/** Edición de una reposición abierta: solo se envían los campos que cambian. */
export const cycleEditInput = z.object({
  expected_on: isoDate.optional(),
  expected_quantity: z.coerce.number().positive().max(99999999.99).optional(),
  priority: z.enum(cyclePriorities).nullable().optional(),
  type: z.enum(cycleTypes).nullable().optional(),
  reason: z.string().trim().min(1).max(1000).optional(),
  expected_version: z.coerce.number().int().min(0),
}).strict().refine(
  (value) => value.expected_on !== undefined || value.expected_quantity !== undefined || value.priority !== undefined || value.type !== undefined,
  'Proporciona al menos un campo para actualizar',
);

export const cycleCreateInput = z.object({
  treatment_id: z.string().min(1).optional(),
  patient_id: z.string().min(1).optional(),
  medication_id: z.string().min(1).optional(),
  branch_id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(160).nullable().optional(),
  responsible_user_id: z.string().min(1).nullable().optional(),
  quantity_per_cycle: z.coerce.number().positive().max(99999999.99).optional(),
  coverage_end_on: isoDate.optional(),
  /** Fecha de venta: cuándo debería entregarse. Sin ella se usa la última dosis del tratamiento. */
  expected_on: isoDate.optional(),
  /** Cantidad a entregar, en unidades del medicamento. Sin ella se usa la entregada en el tratamiento. */
  expected_quantity: z.coerce.number().positive().max(99999999.99).optional(),
  /** Cambio de la programación de dosis (mismos campos de texto que `POST /treatments/:id/dose-schedules`, sin `effective_from`); se aplica al entregar. */
  pending_dose_schedule: z.record(z.string(), z.string()).optional(),
  priority: z.enum(cyclePriorities).optional(),
  type: z.enum(cycleTypes).optional(),
}).strict().refine(
  (value) => value.treatment_id || (value.patient_id && value.medication_id && value.branch_id && value.quantity_per_cycle),
  'Falta el tratamiento o los datos para crearlo (paciente, producto, compañía y cantidad)',
);

/**
 * Cierre de un ciclo cuyo medicamento NO salió de la farmacia: el paciente lo
 * compró en otro lado (Compra Externa). Registra esa compra, cierra el ciclo
 * como entregado y extiende la cobertura.
 */
export const cycleCloseExternalInput = z.object({
  quantity: z.coerce.number().positive().max(99999999.999),
  purchased_on: isoDate,
  place: z.string().trim().max(160).nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
}).strict();

export const eligibleTreatmentsQuery = z.object({
  q: z.string().trim().max(100).optional(),
  patient_id: z.string().min(1).max(100).optional(),
}).strict();

const csvIds = z.string().min(1).max(2000).transform((value) => value.split(',').map((id) => id.trim()).filter(Boolean)).pipe(z.array(z.string().min(1)).min(1).max(50));

export const cycleSortFields = ['expected_on', 'created_at', 'coverage_end_on', 'derived_status', 'status', 'patient', 'medication'] as const;
const sortParam = z.string().max(200).transform((value) => value.split(',').filter(Boolean)).pipe(
  z.array(z.string().regex(/^[a-z_]+:(asc|desc)$/)).max(3),
).refine((parts) => parts.every((part) => (cycleSortFields as readonly string[]).includes(part.split(':')[0]!)), 'Campo de orden desconocido');

/** Table-only filters: dates, association sets combinable with and/or, and multi-sort. */
export const cycleTableFields = {
  activity_from: isoDate.optional(),
  activity_to: isoDate.optional(),
  coverage_from: isoDate.optional(),
  coverage_to: isoDate.optional(),
  patient_ids: csvIds.optional(),
  medication_ids: csvIds.optional(),
  branch_ids: csvIds.optional(),
  responsible_ids: csvIds.optional(),
  treatment_ids: csvIds.optional(),
  match: z.enum(['and', 'or']).default('and'),
  /** Una o varias etapas del tablero separadas por coma; un ciclo coincide si está en cualquiera. */
  stage_id: csvIds.optional(),
  cp_key: z.string().max(60).optional(),
  cp_value: z.string().max(200).optional(),
  sort: sortParam.optional(),
};

export const cycleBatchInput = z.discriminatedUnion('action', [
  z.object({ action: z.literal('assign_responsible'), responsible_user_id: z.string().min(1).nullable() }),
  z.object({ action: z.literal('change_stage'), to_status: z.enum(['to_notify', 'notified', 'confirmed', 'prepared']), confirm_out_of_stock: z.boolean().optional() }),
  z.object({ action: z.literal('create_tasks'), title: z.string().trim().min(1).max(160), assigned_to: z.string().min(1).nullable().optional(), due_on: isoDate.optional() }),
  z.object({ action: z.literal('archive'), reason: z.string().trim().min(1).max(500).optional() }),
]).and(z.object({
  ids: z.array(z.string().min(1)).min(1).max(200),
  confirm: z.literal(true, { errorMap: () => ({ message: 'La acción por lote requiere confirmación' }) }),
}));

export const cycleListQuery = z.object({
  ...boardFilterFields,
  ...cycleTableFields,
  /** Uno o varios estados separados por coma (`prepared,notified`). */
  status: z.string().max(200)
    .transform((value) => value.split(',').map((item) => item.trim()).filter(Boolean))
    .pipe(z.array(z.enum(refillCycleStatuses)).min(1).max(refillCycleStatuses.length))
    .optional(),
  ...pagingFields,
}).strict();

/** Histórico de reposiciones (tablas `_h`): filtros simples y paginación. */
export const cycleHistoryQuery = z.object({
  q: z.string().trim().max(100).optional(),
  branch_id: z.string().min(1).optional(),
  stage: z.string().trim().max(60).optional(),
  closed_from: isoDate.optional(),
  closed_to: isoDate.optional(),
  ...pagingFields,
}).strict();
