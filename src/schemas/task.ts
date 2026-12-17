import { z } from 'zod';
import { pagingFields } from '../infra/pagination.js';

export const taskTypes = [
  'call',
  'renew_prescription',
  'prepare_delivery',
  'other',
] as const;
/** open = Pendiente, in_progress = En proceso, paused = En pausa, rescheduled = Reagendada, done = Completada, cancelled = Cancelada. */
export const taskStatuses = [
  'open',
  'in_progress',
  'paused',
  'rescheduled',
  'done',
  'cancelled',
] as const;
export const activeTaskStatuses = [
  'open',
  'in_progress',
  'paused',
  'rescheduled',
] as const;
export const taskPriorities = ['low', 'medium', 'high', 'urgent'] as const;
export const taskFilters = ['all', 'today', 'overdue', 'upcoming'] as const;

/** Tolerancia de UTC+14: "hoy" en cualquier zona horaria nunca es anterior a 14h antes del inicio del día UTC. */
const DUE_TOLERANCE_MS = 14 * 60 * 60 * 1000;
const dueAtField = z.coerce.date().refine((value) => {
  const now = new Date();
  const dayStart = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return value.getTime() >= dayStart - DUE_TOLERANCE_MS;
}, 'La fecha de vencimiento no puede ser anterior a hoy');

const taskFields = {
  type: z.enum(taskTypes),
  custom_type_id: z.string().min(1).nullable().optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).nullable().optional(),
  due_at: dueAtField,
  priority: z.enum(taskPriorities).optional(),
  reminder_minutes_before: z.coerce.number().int().min(0).nullable().optional(),
  assigned_to: z.string().min(1).nullable().optional(),
  branch_id: z.string().min(1).nullable().optional(),
  patient_id: z.string().min(1).nullable().optional(),
  treatment_id: z.string().min(1).nullable().optional(),
  cycle_id: z.string().min(1).nullable().optional(),
  auto_generated: z.boolean().optional(),
};

export const taskCreate = z
  .object({ ...taskFields, is_alert: z.boolean().optional() })
  .strict()
  .refine(
    (value) => !value.is_alert || Boolean(value.cycle_id),
    'Una alerta de seguimiento debe estar ligada a una reposición',
  );
export const taskPatch = z
  .object({
    ...taskFields,
    type: taskFields.type.optional(),
    title: taskFields.title.optional(),
    due_at: dueAtField.optional(),
    status: z.enum(taskStatuses).optional(),
  })
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Proporciona al menos un campo para actualizar',
  );
export const taskCustomTypeCreate = z
  .object({ name: z.string().trim().min(1).max(60) })
  .strict();
export const taskParams = z.object({ id: z.string().min(1) });
export const taskCommentCreate = z
  .object({ body: z.string().trim().min(1).max(2000) })
  .strict();

const filterAliases: Record<string, (typeof taskFilters)[number]> = {
  all: 'all',
  todas: 'all',
  today: 'today',
  hoy: 'today',
  overdue: 'overdue',
  vencidas: 'overdue',
  upcoming: 'upcoming',
  proximas: 'upcoming',
  próximas: 'upcoming',
};

export function parseTaskFilter(
  value: string | undefined,
): (typeof taskFilters)[number] | undefined {
  if (!value) return 'all';
  return filterAliases[value.trim().toLowerCase()];
}

export const taskListQuery = z.object({
  filter: z.string().optional(),
  status: z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(z.enum(taskStatuses)).min(1))
    .optional(),
  branch_id: z.string().optional(),
  patient_id: z.string().optional(),
  treatment_id: z.string().optional(),
  cycle_id: z.string().optional(),
  assigned_to: z.string().optional(),
  is_alert: z.enum(['true', 'false']).optional(),
  /** `true`: solo con fecha ya pasada; `false`: sin fecha o con fecha por llegar. */
  overdue: z.enum(['true', 'false']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().optional(),
  ...pagingFields,
});
