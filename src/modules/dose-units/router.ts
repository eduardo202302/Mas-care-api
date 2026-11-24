import { Router } from 'express';
import { z } from 'zod';
import { puede } from '../../domain/permissions.js';
import { ApiError } from '../../infra/errors.js';
import { withTenant } from '../../infra/prisma.js';
import { resolveTenant } from '../../infra/tenant.js';
import { validateBody, validateParams } from '../../infra/validate.js';
import { record } from '../audit/record.js';
import { doseUnitCreate, doseUnitParams, doseUnitPatch } from '../../schemas/doseUnit.js';

export const doseUnitsRouter = Router();
doseUnitsRouter.use(resolveTenant);

const DEFAULT_DOSE_UNITS = [
  'tableta', 'cápsula', 'ampolla', 'gotas', 'cucharada', 'cucharadita',
  'ml', 'sobre', 'parche', 'inhalación', 'supositorio', 'aplicación',
];

const requirePermission = (role: Parameters<typeof puede>[0], action: Parameters<typeof puede>[1]) => {
  if (!puede(role, action)) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
};

function isUniqueConflict(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}

const nameInUse = () => new ApiError(409, 'DOSE_UNIT_NAME_IN_USE', 'Ya existe una unidad con este nombre.', { name: 'Ya existe una unidad con este nombre.' });

doseUnitsRouter.get('/', async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'medications:read');
  const data = await withTenant(tenant.organizationId, async (tx) => {
    // Cada organización arranca con el catálogo base la primera vez que lo consulta.
    if (await tx.doseUnit.count() === 0) {
      await tx.doseUnit.createMany({
        data: DEFAULT_DOSE_UNITS.map((name) => ({ name, organizationId: tenant.organizationId })),
        skipDuplicates: true,
      });
    }
    return tx.doseUnit.findMany({ orderBy: [{ name: 'asc' }] });
  });
  res.json({ data });
});

doseUnitsRouter.post('/', validateBody(doseUnitCreate), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'medications:write');
    const input = req.body as z.infer<typeof doseUnitCreate>;
    const created = await withTenant(tenant.organizationId, async (tx) => {
      let unit;
      try {
        unit = await tx.doseUnit.create({ data: { name: input.name, organizationId: tenant.organizationId } });
      } catch (error) {
        if (isUniqueConflict(error)) throw nameInUse();
        throw error;
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'dose-unit.create', subjectId: unit.id });
      return unit;
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

doseUnitsRouter.patch('/:id', validateParams(doseUnitParams), validateBody(doseUnitPatch), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'medications:write');
    const { id } = res.locals.validatedParams as z.infer<typeof doseUnitParams>;
    const input = req.body as z.infer<typeof doseUnitPatch>;
    const updated = await withTenant(tenant.organizationId, async (tx) => {
      const existing = await tx.doseUnit.findUnique({ where: { organizationId_id: { organizationId: tenant.organizationId, id } } });
      if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Unidad no encontrada.');
      let unit;
      try {
        unit = await tx.doseUnit.update({ where: { organizationId_id: { organizationId: tenant.organizationId, id } }, data: { name: input.name } });
      } catch (error) {
        if (isUniqueConflict(error)) throw nameInUse();
        throw error;
      }
      // Los medicamentos guardan el nombre como texto: se renombran junto con la unidad.
      if (existing.name !== input.name) {
        await tx.medication.updateMany({ where: { doseUnit: existing.name }, data: { doseUnit: input.name } });
      }
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'dose-unit.update', subjectId: id });
      return unit;
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

doseUnitsRouter.delete('/:id', validateParams(doseUnitParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'medications:write');
  const { id } = res.locals.validatedParams as z.infer<typeof doseUnitParams>;
  await withTenant(tenant.organizationId, async (tx) => {
    const existing = await tx.doseUnit.findUnique({ where: { organizationId_id: { organizationId: tenant.organizationId, id } } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Unidad no encontrada.');
    const inUse = await tx.medication.count({ where: { doseUnit: existing.name } });
    if (inUse > 0) {
      throw new ApiError(409, 'DOSE_UNIT_IN_USE', `No se puede eliminar: ${inUse} medicamento${inUse === 1 ? '' : 's'} usa${inUse === 1 ? '' : 'n'} esta unidad.`);
    }
    await tx.doseUnit.delete({ where: { organizationId_id: { organizationId: tenant.organizationId, id } } });
    await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'dose-unit.delete', subjectId: id });
  });
  res.status(204).end();
});
