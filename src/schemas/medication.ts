import { z } from 'zod';
import { pagingFields } from '../infra/pagination.js';

const optionalMedicationText = (max: number) => z.string().trim().min(1).max(max).nullable().optional();
const unitsPerPackageValue = z.coerce.number().positive().max(999999.99);
const optionRow = z.object({
  presentation: z.string().trim().min(1).max(160),
  doseUnit: z.string().trim().min(1).max(40),
  unitsPerPackage: unitsPerPackageValue,
}).strict();
const fields = {
  brandName: optionalMedicationText(160),
  genericName: optionalMedicationText(160),
  activeIngredient: optionalMedicationText(240),
  /** Opción principal (la primera de options); la usan importaciones y reportes. */
  presentation: z.string().trim().min(1).max(160).optional(),
  doseUnit: z.string().trim().min(1).max(40).optional(),
  unitsPerPackage: unitsPerPackageValue.nullable().optional(),
  /** Presentaciones del medicamento, cada una con su propia unidad de dosis y unidades por envase. */
  options: z.array(optionRow).min(1).max(30).optional(),
};
const hasName = (value: { brandName?: string | null | undefined; genericName?: string | null | undefined; activeIngredient?: string | null | undefined }) =>
  Boolean(value.brandName || value.genericName || value.activeIngredient);
const hasPresentation = (value: { presentation?: string | undefined; options?: unknown[] | undefined }) =>
  Boolean(value.presentation) || Boolean(value.options?.length);

export const medicationCreate = z.object(fields).strict()
  .refine(hasName, 'Indica marca, nombre genérico o principio activo')
  .refine(hasPresentation, { message: 'Indica al menos una presentación', path: ['options'] });
export const medicationPatch = z.object(fields).partial().strict()
  .refine((value) => Object.keys(value).length > 0, 'Proporciona al menos un campo para actualizar')
export const medicationParams = z.object({ id: z.string().min(1) });
export const medicationAttachmentParams = z.object({ id: z.string().min(1), attachmentId: z.string().min(1) });
export const medicationListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  /** 'false' = activos (por defecto), 'true' = archivados, 'all' = todos. */
  archived: z.enum(['true', 'false', 'all']).default('false'),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().optional(),
  ...pagingFields,
});

export type MedicationOption = { presentation: string; doseUnit: string; unitsPerPackage: number | null };

type OptionFields = {
  presentation?: string | undefined;
  doseUnit?: string | undefined;
  unitsPerPackage?: number | null | undefined;
  options?: { presentation: string; doseUnit: string; unitsPerPackage: number }[] | undefined;
};

/** Filas de opciones de un medicamento guardado (listas alineadas por posición; sin listas usa sus columnas principales). */
export function medicationOptionRows(medication: {
  presentation: string;
  doseUnit: string;
  unitsPerPackage: { toString(): string } | number | null;
  presentations: string[];
  doseUnits: string[];
  unitsPerPackageOptions: { toString(): string }[];
}): MedicationOption[] {
  if (!medication.presentations.length) {
    return [{
      presentation: medication.presentation,
      doseUnit: medication.doseUnit,
      unitsPerPackage: medication.unitsPerPackage === null ? null : Number(medication.unitsPerPackage),
    }];
  }
  return medication.presentations.map((presentation, index) => ({
    presentation,
    doseUnit: medication.doseUnits[index] ?? medication.doseUnit,
    unitsPerPackage: medication.unitsPerPackageOptions[index] === undefined ? null : Number(medication.unitsPerPackageOptions[index]),
  }));
}

/**
 * Convierte las opciones (o la presentación única de importaciones) en las tres
 * listas alineadas por posición y deja la primera como principal. Una
 * presentación repetida se conserva una sola vez.
 */
type WithLists<T> = Omit<T, 'options'> & { presentations?: string[]; doseUnits?: string[]; unitsPerPackageOptions?: number[] };

export function withMedicationOptions<T extends OptionFields>(input: T): WithLists<T> {
  const { options, ...rest } = input;
  let rows: MedicationOption[] | undefined;
  if (options) {
    const seen = new Set<string>();
    rows = options.filter((row) => !seen.has(row.presentation) && seen.add(row.presentation));
  } else if (rest.presentation !== undefined) {
    rows = [{ presentation: rest.presentation, doseUnit: rest.doseUnit ?? 'tablet', unitsPerPackage: rest.unitsPerPackage ?? null }];
  }
  if (!rows) return rest as WithLists<T>;
  const [first] = rows;
  return {
    ...rest,
    presentation: first!.presentation,
    doseUnit: first!.doseUnit,
    unitsPerPackage: first!.unitsPerPackage,
    presentations: rows.map((row) => row.presentation),
    doseUnits: rows.map((row) => row.doseUnit),
    unitsPerPackageOptions: rows.flatMap((row) => (row.unitsPerPackage === null ? [] : [row.unitsPerPackage])),
  } as WithLists<T>;
}
