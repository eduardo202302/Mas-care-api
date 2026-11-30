import { z } from 'zod';

const isoDate = z.string().date();
const pickedUpBy = z.enum(['patient', 'caregiver', 'home_delivery', 'other']);
const messageChannel = z.enum(['whatsapp', 'call']);

export const deliveryInput = z.object({
  quantity: z.coerce.number().positive().max(99999999.99),
  delivered_on: isoDate,
  picked_up_by: pickedUpBy,
  picked_up_by_name: z.string().trim().min(1).max(160).nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
  /** Sucursal donde se entregó; por defecto la del tratamiento. */
  branch_id: z.string().min(1).optional(),
  /** Por defecto no se abre la siguiente reposición: se crea a mano desde "Crear Reposición". */
  open_next_cycle: z.boolean().default(false),
}).strict();

export const deliveryHeaders = z.object({
  'idempotency-key': z.string().trim().min(1).max(200).optional(),
});

export const cycleParams = z.object({ id: z.string().min(1) });

export const noticePreviewQuery = z.object({
  channel: messageChannel.optional(),
});

/** Medios por los que se puede avisar al paciente y dejar constancia (Gmail es el correo). */
export const noticeLogChannels = ['whatsapp', 'email', 'telegram', 'call'] as const;

export const noticeLoggedInput = z.object({
  channel: z.enum(noticeLogChannels),
  /** Quién respondió del lado del paciente (él mismo, un familiar, un cuidador…). */
  contact_name: z.string().trim().min(1).max(160),
  /** Lo que se habló. */
  note: z.string().trim().min(1).max(2000),
  /** `false`: solo deja constancia; la reposición no pasa de "Por avisar" a "Avisado" (el usuario ya la movió). */
  advance: z.boolean().optional(),
}).strict();
