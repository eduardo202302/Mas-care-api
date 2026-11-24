import { z } from 'zod';

const doseUnitFields = {
  name: z.string().trim().min(1, 'Escribe el nombre de la unidad.').max(50),
};

export const doseUnitCreate = z.object(doseUnitFields).strict();
export const doseUnitPatch = z.object(doseUnitFields).strict();
export const doseUnitParams = z.object({ id: z.string().min(1) });
