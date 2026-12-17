import { z } from 'zod';
import { pagingFields } from '../infra/pagination.js';

export const contactChannel = z.enum(['whatsapp', 'call', 'sms', 'telegram', 'email']);
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
// Passthrough: new address fields are accepted without a schema change or migration.
const patientAddressDetails = z.object({
  address: z.string().trim().max(500).optional(),
  region: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).optional(),
  sector: z.string().trim().max(120).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
}).partial().passthrough();
const patientFields = {
  primaryBranchId: z.string().min(1),
  fullName: z.string().trim().min(1).max(160),
  documentId: optionalText(100),
  birthDate: z.string().date().nullable().optional(),
  phone: optionalText(40),
  phoneHasWhatsapp: z.boolean().optional(),
  email: z.string().trim().email().max(254).nullable().optional(),
  addressDetails: patientAddressDetails.nullable().optional(),
  /** Direcciones adicionales; `addressDetails` es siempre la principal. */
  additionalAddresses: z.array(patientAddressDetails).max(10).optional(),
  preferredChannel: contactChannel.nullable().optional(),
  /** Forma de pago habitual del paciente. */
  paymentMethod: z.enum(['cash', 'card', 'transfer']).nullable().optional(),
  /** Si el cliente retira o se lo lleva el mensajero. */
  deliveryType: z.enum(['cliente', 'mensajero']).nullable().optional(),
  careNotes: z.string().trim().max(5000).nullable().optional(),
  responsibleUserId: z.string().min(1).nullable().optional(),
  /** Mensajero asignado para las entregas del paciente. */
  courierUserId: z.string().min(1).nullable().optional(),
  customValues: z.record(z.string(), z.unknown()).optional(),
};

export const patientCreate = z.object(patientFields);
export const patientPatch = z.object(patientFields).partial()
  .refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar');
export const patientParams = z.object({ id: z.string().min(1) });

export const patientSortFields = ['created_at', 'full_name', 'document_id', 'birth_date'] as const;
const patientSort = z.string().max(200).transform((value) => value.split(',').filter(Boolean)).pipe(
  z.array(z.string().regex(/^[a-z_]+:(asc|desc)$/)).max(3),
).refine((parts) => parts.every((part) => (patientSortFields as readonly string[]).includes(part.split(':')[0]!)), 'Campo de orden desconocido');

export const patientListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  branchId: z.string().optional(),
  responsibleUserId: z.string().optional(),
  /** 'false' (por defecto) = activos, 'true' = archivados, 'all' = todos. */
  archived: z.enum(['true', 'false', 'all']).default('false'),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().optional(),
  sort: patientSort.optional(),
  cp_key: z.string().max(60).optional(),
  cp_value: z.string().max(200).optional(),
  created_from: z.string().date().optional(),
  created_to: z.string().date().optional(),
  activity_from: z.string().date().optional(),
  activity_to: z.string().date().optional(),
  expected_from: z.string().date().optional(),
  expected_to: z.string().date().optional(),
  coverage_from: z.string().date().optional(),
  coverage_to: z.string().date().optional(),
  ...pagingFields,
});

export const duplicateCheck = z.object({
  documentId: z.string().trim().min(1).max(100).optional(),
  phone: z.string().trim().min(1).max(40).optional(),
}).strict().refine((value) => value.documentId || value.phone, 'Documento o teléfono requerido');

export const caregiverInput = z.object({
  fullName: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(1).max(40),
  relationship: z.string().trim().min(1).max(80),
  addressDetails: patientAddressDetails.nullable().optional(),
  isPrimary: z.boolean().default(false),
}).strict();
export const caregiverPatch = caregiverInput.partial().strict()
  .refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar');
export const caregiverParams = patientParams.extend({ caregiverId: z.string().min(1) });

export const consentPaymentMethods = ['cash', 'card', 'transfer'] as const;
export const consentInput = z.object({
  granted: z.boolean(),
  channel: contactChannel,
  evidence: z.string().trim().max(1000).nullable().optional(),
  /** Tratamiento activo del paciente al que aplica; sin él aplica al paciente en general. */
  treatmentId: z.string().min(1).nullable().optional(),
  /** Fin del consentimiento (último día vigente). */
  validUntil: z.string().date().nullable().optional(),
  paymentMethod: z.enum(consentPaymentMethods).nullable().optional(),
}).strict();
export const contactConsentInput = z.object({
  /** Un solo canal por consentimiento. */
  channel: contactChannel,
  paymentMethod: z.enum(consentPaymentMethods).nullable().optional(),
  evidence: z.string().trim().max(1000).nullable().optional(),
  /** Quita el archivo de evidencia guardado (si se adjunta uno nuevo, lo reemplaza sin necesidad de esto). */
  removeEvidenceFile: z.boolean().optional(),
}).strict();
export const consentParams = patientParams.extend({ consentId: z.string().min(1) });

export const patientDoctorInput = z.object({
  doctorId: z.string().min(1),
  isPrimary: z.boolean().default(false),
  notes: z.string().trim().max(2000).nullable().optional(),
}).strict();
export const patientDoctorPatch = z.object({
  isPrimary: z.boolean().optional(),
  isActive: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar');
export const patientDoctorParams = patientParams.extend({ doctorId: z.string().min(1) });

export const patientConditionStatuses = ['active', 'controlled', 'resolved'] as const;
export const patientConditionInput = z.object({
  healthConditionId: z.string().min(1),
  status: z.enum(patientConditionStatuses).default('active'),
  diagnosedOn: z.string().date().nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  isPrimary: z.boolean().default(false),
}).strict();
export const patientConditionPatch = z.object({
  status: z.enum(patientConditionStatuses).optional(),
  diagnosedOn: z.string().date().nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  isPrimary: z.boolean().optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar');
export const patientConditionParams = patientParams.extend({ conditionId: z.string().min(1) });

export const activityInput = z.object({
  type: z.enum(['note', 'call', 'email', 'meeting']),
  body: z.string().trim().min(1).max(5000),
  // Email and meeting entries are dated by the user; notes and calls default to now.
  occurredOn: z.string().date().optional(),
  treatmentId: z.string().min(1).optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
}).strict();
export const activityListQuery = z.object({ limit: z.coerce.number().int().min(1).max(100).default(25), cursor: z.string().optional(), treatment_id: z.string().optional(), type: z.enum(['note', 'call', 'email', 'meeting']).optional(), ...pagingFields });
