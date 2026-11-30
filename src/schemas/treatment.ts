import { z } from 'zod';
import { derivedStatuses, treatmentStatuses } from '../domain/coverage.js';
import { optionalPaging } from '../infra/pagination.js';

const optionalText = (max: number) => z.string().trim().min(1).max(max).nullable().optional();
const isoDate = z.string().date();

const treatmentFields = {
  patient_id: z.string().min(1),
  medication_id: z.string().min(1),
  branch_id: z.string().min(1),
  name: optionalText(160),
  /** Agrupa tratamientos creados juntos desde una misma sesión de "agregar medicamentos" en el perfil de salud; generado por el frontend, no referencia ninguna otra tabla. */
  prescription_group_id: optionalText(64),
  responsible_user_id: z.string().min(1).nullable().optional(),
  dose_per_intake: z.coerce.number().positive().max(99999.999),
  intakes_per_day: z.coerce.number().positive().max(999.999),
  quantity_per_cycle: z.coerce.number().positive().max(99999999.99),
  /** Opciones del medicamento elegidas para este tratamiento; si faltan se usan las principales del medicamento. */
  presentation: optionalText(160),
  dose_unit: optionalText(40),
  units_per_package: z.coerce.number().positive().max(999999.99).nullable().optional(),
  delivered_quantity: z.number().positive().max(99999999.99).nullable().optional(),
  quantity_to_consume: z.number().positive().max(99999999.99).nullable().optional(),
  /** Días antes del fin de cobertura en que se avisa; si falta se usa el de Parámetros de Tiempo. */
  notice_lead_days: z.number().int().min(0).max(365).nullable().optional(),
  start_date: isoDate,
  end_date: isoDate.nullable().optional(),
  prescriber_name: optionalText(160),
  /** Médico registrado que prescribe. Tiene prioridad sobre prescriber_name. */
  prescriber_id: optionalText(64),
  prescription_expires_on: isoDate.nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
  custom_values: z.record(z.string(), z.unknown()).optional(),
};

/** La fecha de fin no puede ser anterior a la de inicio (solo se compara si vienen ambas). */
const endNotBeforeStart = (value: { start_date?: string | undefined; end_date?: string | null | undefined }) =>
  !value.start_date || !value.end_date || value.end_date >= value.start_date;
const endNotBeforeStartIssue = {
  message: 'La fecha de fin no puede ser anterior a la fecha de inicio',
  path: ['end_date'],
};

export const treatmentCreate = z.object({
  ...treatmentFields,
  /** Fecha de venta de su primera reposición (cuándo debería entregarse). Sin ella se usa la fecha de inicio. */
  expected_on: isoDate.optional(),
  /** Con `false` solo se crea el tratamiento, sin su primera reposición (se registra aparte desde "Crear Reposición"). */
  create_cycle: z.boolean().optional(),
}).strict()
  .refine(endNotBeforeStart, endNotBeforeStartIssue);
export const treatmentPatch = z.object(treatmentFields).partial().strict()
  .refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar')
  .refine(endNotBeforeStart, endNotBeforeStartIssue);
export const treatmentParams = z.object({ id: z.string().min(1) });

export const treatmentListQuery = z.object({
  patient_id: z.string().optional(),
  branch_id: z.string().optional(),
  responsible_user_id: z.string().optional(),
  derived_status: z.enum(derivedStatuses).optional(),
  prescription_group_id: z.string().optional(),
  /** `all` muestra todos los estados (equivale a no filtrar). */
  status: z.enum([...treatmentStatuses, 'all']).optional(),
  /** Búsqueda por paciente, medicamento o nombre del tratamiento. */
  q: z.string().trim().min(1).max(120).optional(),
  ...optionalPaging.shape,
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

const reason = z.string().trim().min(1, 'El motivo es obligatorio').max(1000);

export const statusReasonInput = z.object({ reason }).strict();
export const coverageAdjustInput = z.object({ new_end_on: isoDate, reason }).strict();
export const prescriptionRenewInput = z.object({ new_expiry: isoDate }).strict();
