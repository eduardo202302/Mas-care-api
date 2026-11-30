import { Router } from 'express';
import { z } from 'zod';
import { branchInput, branchListQuery } from '../../schemas/branch.js';
import { puede } from '../../domain/permissions.js';
import { resolveTenant } from '../../infra/tenant.js';
import { withTenant } from '../../infra/prisma.js';
import { ApiError } from '../../infra/errors.js';
import { Prisma } from '@prisma/client';
import { record } from '../audit/record.js';
import { sliceIfPaged } from '../../infra/pagination.js';
import { validateBody, validateParams, validateQuery } from '../../infra/validate.js';
import { canAccessBranch } from '../../infra/patient-access.js';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { stockMarkInput, stockMarkParams } from '../../schemas/stock.js';

/** Un usuario sin acceso a todas las sucursales solo ve y modifica las que tiene asignadas. */
async function branchScope(tx: Prisma.TransactionClient, tenant: NonNullable<Express.Request['tenant']>): Promise<Prisma.BranchWhereInput> {
  const ids = await accessibleBranchIds(tx, tenant);
  return ids === null ? {} : { id: { in: ids } };
}

const compact = (value: object) => Object.fromEntries(Object.entries(value).filter(([, field]) => field !== undefined));

export const branchesRouter = Router();
branchesRouter.use(resolveTenant);
branchesRouter.get('/', validateQuery(branchListQuery), async (req, res, next) => {
  try { const t = req.tenant!;
    const query = res.locals.validatedQuery as z.infer<typeof branchListQuery>;
    // Quien puede ver los usuarios (misma regla que /users) ve todas las sucursales de la compañía al pedir scope=organization.
    const canSeeAll = query.scope === 'organization' && (puede(t.permissions, 'branches:read') || puede(t.permissions, 'patients:read') || puede(t.permissions, 'users:write'));
    // Sin 'scope=organization' cualquier miembro ve las sucursales que tiene asignadas (las mismas que devuelve /me), para poder filtrar por ellas.
    const branches = await withTenant(t.organizationId, async (tx) => tx.branch.findMany({ where: { organizationId: t.organizationId, ...(canSeeAll ? {} : await branchScope(tx, t)), ...(query.archived === 'all' ? {} : { archivedAt: query.archived === 'true' ? { not: null } : null }) }, orderBy: { name: 'asc' } })); res.json(sliceIfPaged(branches, query));
  } catch (e) { next(e); }
});
branchesRouter.post('/', validateBody(branchInput), async (req, res, next) => {
  try { const t = req.tenant!; if (!puede(t.permissions, 'branches:write')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
    const input = req.body as z.infer<typeof branchInput>;
    const branch = await withTenant(t.organizationId, async (tx) => {
      const created = await tx.branch.create({ data: { ...compact(input), organizationId: t.organizationId } as Prisma.BranchUncheckedCreateInput });
      await record(tx, { organizationId: t.organizationId, actorId: t.userId, action: 'branch.create', subjectId: created.id });
      return created;
    }); res.status(201).json(branch);
  } catch (e) { next(e); }
});
branchesRouter.get('/:id', validateParams(z.object({ id: z.string().min(1) })), async (req, res, next) => {
  try { const tenant = req.tenant!; if (!puede(tenant.permissions, 'branches:read')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied'); const params = res.locals.validatedParams as { id: string }; const branch = await withTenant(tenant.organizationId, async (tx) => tx.branch.findFirst({ where: { organizationId: tenant.organizationId, ...await branchScope(tx, tenant), id: params.id, archivedAt: null } })); if (!branch) throw new ApiError(404, 'NOT_FOUND', 'Branch not found'); res.json(branch); }
  catch (e) { next(e); }
});
const branchUpdate = branchInput.partial().strict();
branchesRouter.patch('/:id', validateParams(z.object({ id: z.string().min(1) })), validateBody(branchUpdate), async (req, res, next) => {
  try { const t = req.tenant!; if (!puede(t.permissions, 'branches:write')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied'); const input = compact(req.body as z.infer<typeof branchUpdate>); const params = res.locals.validatedParams as { id: string };
    const branch = await withTenant(t.organizationId, async (tx) => { const exists = await tx.branch.findFirst({ where: { organizationId: t.organizationId, ...await branchScope(tx, t), id: params.id, archivedAt: null } }); if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Branch not found'); const updated = await tx.branch.update({ where: { organizationId_id: { organizationId: t.organizationId, id: exists.id } }, data: input as Prisma.BranchUpdateInput }); await record(tx, { organizationId: t.organizationId, actorId: t.userId, action: 'branch.update', subjectId: exists.id }); return updated; }); res.json(branch);
  } catch (e) { next(e); }
});
branchesRouter.delete('/:id', validateParams(z.object({ id: z.string().min(1) })), async (req, res, next) => {
  try { const t = req.tenant!; if (!puede(t.permissions, 'branches:write')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
    const params = res.locals.validatedParams as { id: string };
    await withTenant(t.organizationId, async (tx) => {
      const exists = await tx.branch.findFirst({ where: { organizationId: t.organizationId, ...await branchScope(tx, t), id: params.id, archivedAt: null } });
      if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
      // A branch with active (non-archived) patients cannot be archived: those
      // patients would be left pointing at an archived branch. Report the blocking
      // count so the UI can tell the user how many patients to move first.
      const activePatientsCount = await tx.patient.count({ where: { organizationId: t.organizationId, primaryBranchId: exists.id, archivedAt: null } });
      if (activePatientsCount > 0) {
        throw new ApiError(409, 'BRANCH_HAS_ACTIVE_PATIENTS', 'La sucursal tiene pacientes activos y no se puede inactivar.', undefined, { active_patients_count: activePatientsCount });
      }
      await tx.branch.update({ where: { organizationId_id: { organizationId: t.organizationId, id: exists.id } }, data: { archivedAt: new Date() } });
      await record(tx, { organizationId: t.organizationId, actorId: t.userId, action: 'branch.archive', subjectId: exists.id });
    }); res.status(204).end();
  } catch (e) { next(e); }
});
branchesRouter.post('/:id/restore', validateParams(z.object({ id: z.string().min(1) })), async (req, res, next) => {
  try { const t = req.tenant!; if (!puede(t.permissions, 'branches:write')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
    const params = res.locals.validatedParams as { id: string };
    const branch = await withTenant(t.organizationId, async (tx) => {
      const exists = await tx.branch.findFirst({ where: { organizationId: t.organizationId, ...await branchScope(tx, t), id: params.id, archivedAt: { not: null } } });
      if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
      const restored = await tx.branch.update({ where: { organizationId_id: { organizationId: t.organizationId, id: exists.id } }, data: { archivedAt: null } });
      await record(tx, { organizationId: t.organizationId, actorId: t.userId, action: 'branch.restore', subjectId: exists.id });
      return restored;
    }); res.json(branch);
  } catch (e) { next(e); }
});
/**
 * Borrado definitivo. Las marcas de stock, plantillas y etiquetas se van en cascada; pacientes, tratamientos,
 * usuarios asignados y demás registros operativos lo bloquean.
 */
branchesRouter.delete('/:id/permanent', validateParams(z.object({ id: z.string().min(1) })), async (req, res, next) => {
  try {
    const t = req.tenant!;
    if (!puede(t.permissions, 'branches:write')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
    const params = res.locals.validatedParams as { id: string };
    try {
      await withTenant(t.organizationId, async (tx) => {
        const exists = await tx.branch.findFirst({ where: { organizationId: t.organizationId, ...await branchScope(tx, t), id: params.id } });
        if (!exists) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
        const [patients, treatments, users, cycles, deliveries, transfers, incidents] = await Promise.all([
          tx.patient.count({ where: { primaryBranchId: exists.id } }),
          tx.treatment.count({ where: { branchId: exists.id } }),
          tx.branchMember.count({ where: { branchId: exists.id } }),
          tx.refillCycle.count({ where: { branchId: exists.id } }),
          tx.delivery.count({ where: { branchId: exists.id } }),
          tx.patientTransfer.count({ where: { OR: [{ fromBranchId: exists.id }, { toBranchId: exists.id }] } }),
          tx.incident.count({ where: { branchId: exists.id } }),
        ]);
        const plural = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : null);
        const parts = [
          plural(patients, 'paciente', 'pacientes'),
          plural(treatments, 'tratamiento', 'tratamientos'),
          plural(users, 'usuario asignado', 'usuarios asignados'),
          plural(cycles, 'ciclo', 'ciclos'),
          plural(deliveries, 'entrega', 'entregas'),
          plural(transfers, 'traspaso', 'traspasos'),
          plural(incidents, 'incidencia', 'incidencias'),
        ].filter((part): part is string => part !== null);
        if (parts.length) {
          throw new ApiError(409, 'BRANCH_IN_USE', `No se puede borrar: tiene registros relacionados (${parts.join(', ')}). Archívala o bórralos primero.`);
        }
        await tx.branch.delete({ where: { organizationId_id: { organizationId: t.organizationId, id: exists.id } } });
        await record(tx, { organizationId: t.organizationId, actorId: t.userId, action: 'branch.purge', subjectId: exists.id });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2003' || error.code === 'P2014')) {
        throw new ApiError(409, 'BRANCH_IN_USE', 'No se puede borrar: tiene registros relacionados. Archívala o bórralos primero.');
      }
      throw error;
    }
    res.status(204).end();
  } catch (e) { next(e); }
});
branchesRouter.put('/:branchId/stock-marks/:medicationId', validateParams(stockMarkParams), validateBody(stockMarkInput), async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'stock:mark')) throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
    const { branchId, medicationId } = res.locals.validatedParams as z.infer<typeof stockMarkParams>;
    const { level } = req.body as z.infer<typeof stockMarkInput>;
    const mark = await withTenant(tenant.organizationId, async (tx) => {
      if (!await canAccessBranch(tx, tenant, branchId)) throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
      const medication = await tx.medication.findFirst({ where: { id: medicationId, archivedAt: null }, select: { id: true } });
      if (!medication) throw new ApiError(404, 'NOT_FOUND', 'Medication not found');
      const existing = await tx.medicationStockMark.findFirst({ where: { branchId, medicationId } });
      const reviewedAt = new Date();
      const saved = existing
        ? await tx.medicationStockMark.update({
          where: { organizationId_branchId_medicationId: { organizationId: tenant.organizationId, branchId, medicationId } },
          data: { level, reviewedAt, reviewedBy: tenant.userId },
        })
        : await tx.medicationStockMark.create({
          data: { organizationId: tenant.organizationId, branchId, medicationId, level, reviewedAt, reviewedBy: tenant.userId },
        });
      await record(tx, { organizationId: tenant.organizationId, actorId: tenant.userId, action: 'stock.mark', subjectId: `${branchId}:${medicationId}` });
      return saved;
    });
    res.json(mark);
  } catch (error) { next(error); }
});
