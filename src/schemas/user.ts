import { z } from 'zod';
import { pagingFields } from '../infra/pagination.js';

export const userListQuery = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(['active', 'inactive', 'all']).default('all'),
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  ...pagingFields,
});

export const userParams = z.object({ id: z.string().min(1) });

const recoveryPin = z
  .string()
  .trim()
  .length(6, 'El PIN debe tener 6 dígitos.')
  .regex(/^\d{6}$/, 'El PIN debe tener 6 dígitos numéricos.');

const username = z.string().trim().min(3, 'Mínimo 3 caracteres.').max(40).regex(/^[A-Za-z0-9._ -]+$/, 'Usa letras, números, espacio, punto, guion o guion bajo.');
const phone = z.string().trim().min(7, 'El WhatsApp debe tener al menos 7 caracteres.').max(20, 'El WhatsApp admite máximo 20 caracteres.');

export const userCreate = z.object({
  name: z.string().trim().min(2).max(120),
  username,
  email: z.string().trim().toLowerCase().email().max(254),
  phone: phone.optional(),
  password: z.string().min(8).max(128),
  pin: recoveryPin.optional(),
  roleId: z.string().min(1, 'Selecciona un rol.'),
  branchIds: z.array(z.string().min(1)).max(50).default([]),
}).strict();

export const userPatch = z.object({
  name: z.string().trim().min(2).max(120),
  username,
  email: z.string().trim().toLowerCase().email().max(254),
  phone: phone.nullable(),
  roleId: z.string().min(1),
  branchIds: z.array(z.string().min(1)).max(50).default([]),
  isActive: z.boolean(),
}).partial().strict();
