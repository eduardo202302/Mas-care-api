import { z } from 'zod';
import { pagingFields } from '../infra/pagination.js';
import { normalizeDomain } from '../domain/company.js';
import { hasOpenDay, weeklySchedule } from './schedule.js';

export const companyStatuses = ['active', 'inactive'] as const;

export const companyPin = z
  .string()
  .trim()
  .length(6, 'El PIN debe tener 6 dígitos.')
  .regex(/^\d{6}$/, 'El PIN debe tener 6 dígitos numéricos.');

export const companyDomain = z
  .string()
  .trim()
  .min(3, 'Ingresa un dominio válido.')
  .max(300, 'Máximo 300 caracteres.')
  .refine((value) => {
    try {
      normalizeDomain(value);
      return true;
    } catch {
      return false;
    }
  }, 'Ingresa un dominio válido, por ejemplo https://farmacia.com.');

export const companyLogo = z
  .string()
  .trim()
  .max(400_000, 'La imagen del logo es demasiado grande.')
  .refine((value) => {
    if (!value) return true;
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Sube una imagen PNG, JPG o WebP válida.')
  .nullable()
  .optional();

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal('').transform(() => undefined));

const transferText = (max: number) => z.string().trim().max(max);
export const transferAccountSchema = z
  .object({
    bank: transferText(120),
    accountType: transferText(60),
    accountNumber: transferText(60),
    holderName: transferText(160),
    holderId: transferText(60),
  })
  .strict();
export type TransferAccount = z.infer<typeof transferAccountSchema>;

const hasAccountData = (account: TransferAccount) => Object.values(account).some(Boolean);

// Varias cuentas bancarias; las vacías se descartan y sin ninguna queda null.
export const transferDetailsSchema = z
  .array(transferAccountSchema)
  .max(20)
  .transform((accounts) => {
    const filled = accounts.filter(hasAccountData);
    return filled.length ? filled : null;
  });

/** Lee lo guardado: antes era una sola cuenta (objeto), ahora es una lista. */
export function readTransferAccounts(value: unknown): TransferAccount[] | null {
  const list = Array.isArray(value) ? value : value && typeof value === 'object' ? [value] : [];
  const accounts = list
    .map((item) => transferAccountSchema.safeParse(item))
    .flatMap((result) => (result.success ? [result.data] : []))
    .filter(hasAccountData);
  return accounts.length ? accounts : null;
}

export const companyCreate = z
  .object({
    name: z.string().trim().min(2, 'Ingresa al menos 2 caracteres.').max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    status: z.enum(companyStatuses).default('active'),
    pin: companyPin.optional(),
    domain: companyDomain,
    logo: companyLogo,
    phone: optionalText(30),
    ownerName: optionalText(120),
    industry: optionalText(120),
    type: optionalText(60),
    city: optionalText(120),
    state: optionalText(120),
    postalCode: optionalText(20),
    address: optionalText(500),
    sector: optionalText(120),
    latitude: optionalText(20),
    longitude: optionalText(20),
    employeeCount: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z.coerce.number().int().min(0).max(10_000_000).optional(),
    ),
    annualRevenue: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z.coerce.number().min(0).max(1_000_000_000_000).optional(),
    ),
    timezone: optionalText(60),
    description: optionalText(2_000),
    linkedinUrl: z
      .string()
      .trim()
      .max(300)
      .optional()
      .or(z.literal('').transform(() => undefined)),
    googleMapsApiKey: optionalText(500),
    appliesCedula: z.boolean().optional(),
    requiresCourier: z.boolean().optional(),
    transferDetails: transferDetailsSchema.nullable().optional(),
    businessHours: weeklySchedule.refine(hasOpenDay, { message: 'Abre al menos un día.' }).optional(),
  })
  .strict();

export const companyPatch = companyCreate.partial().strict();

export const companyListQuery = z.object({
  q: z.string().trim().max(120).optional(),
  // 'all' = active and inactive together (same as omitting it).
  status: z.enum([...companyStatuses, 'all']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  ...pagingFields,
});

export const companyParams = z.object({ id: z.string().min(1) });
