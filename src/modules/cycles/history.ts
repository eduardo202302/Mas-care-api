import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { paginate } from '../../infra/pagination.js';
import { withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds } from '../../lib/search.js';
import type { cycleHistoryQuery } from '../../schemas/board.js';
import { addDays } from '../../domain/coverage.js';
import { dateOnly } from '../board/service.js';
import { defaultStageOf } from '../pipelines/initialStage.js';

type Tenant = NonNullable<Express.Request['tenant']>;

/** Reposiciones archivadas (tablas `_h`): las que estaban en Cancelado, Entregado Paciente y Compra Externa. */
export async function historyData(tenant: Tenant, query: z.infer<typeof cycleHistoryQuery>) {
  return withTenant(tenant.organizationId, async (tx) => {
    const and: Prisma.RefillCycleHWhereInput[] = [];
    const branchIds = await accessibleBranchIds(tx, tenant);
    if (branchIds !== null) and.push({ branchId: { in: branchIds } });
    if (query.branch_id) and.push({ branchId: query.branch_id });
    if (!tenant.permissions.has('cycles:view-all')) {
      const mine = await tx.treatment.findMany({ where: { responsibleUserId: tenant.userId }, select: { id: true } });
      and.push({ treatmentId: { in: mine.map((item) => item.id) } });
    }
    if (query.q) {
      const patientIds = await accentInsensitiveIds(tx, 'patients', ['full_name'], query.q);
      const treatments = await tx.treatment.findMany({ where: { patientId: { in: patientIds } }, select: { id: true } });
      and.push({ treatmentId: { in: treatments.map((item) => item.id) } });
    }
    if (query.closed_from || query.closed_to) {
      and.push({
        closedAt: {
          ...(query.closed_from ? { gte: dateOnly(query.closed_from) } : {}),
          ...(query.closed_to ? { lt: addDays(dateOnly(query.closed_to), 1) } : {}),
        },
      });
    }

    const stages = await tx.pipelineStage.findMany({
      where: { pipeline: { key: 'refill_cycles' } },
      orderBy: { position: 'asc' },
      select: { id: true, name: true, systemStatus: true, isInitial: true },
    });
    const stageOf = (cycle: { status: string; stageId: string | null }) => {
      const column = cycle.status === 'delivered' || cycle.status === 'not_picked_up' ? 'closed' : cycle.status;
      const inColumn = stages.filter((stage) => stage.systemStatus === column);
      return (inColumn.find((stage) => stage.id === cycle.stageId) ?? defaultStageOf(inColumn))?.name ?? null;
    };
    if (query.stage) {
      const wanted = query.stage.toLowerCase();
      const names = stages.filter((stage) => stage.name.trim().toLowerCase() === wanted);
      // Con una etapa elegida se filtra en memoria por su nombre real (incluye las reposiciones sin etapa de la columna).
      const candidates = await tx.refillCycleH.findMany({ where: { AND: and }, select: { id: true, status: true, stageId: true } });
      const ids = candidates.filter((cycle) => names.length && stageOf(cycle)?.trim().toLowerCase() === wanted).map((cycle) => cycle.id);
      and.push({ id: { in: ids } });
    }

    const where: Prisma.RefillCycleHWhereInput = { AND: and };
    const paged = await paginate(
      query,
      (args) => tx.refillCycleH.findMany({
        where,
        orderBy: [{ closedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }, { id: 'asc' }],
        take: args.take,
        skip: args.skip,
      }),
      () => tx.refillCycleH.count({ where }),
    );

    const treatments = await tx.treatment.findMany({
      where: { id: { in: [...new Set(paged.data.map((cycle) => cycle.treatmentId))] } },
      select: {
        id: true, numericId: true, patientId: true, responsibleUserId: true,
        patient: { select: { fullName: true } },
        medication: { select: { brandName: true, genericName: true, presentation: true } },
      },
    });
    const treatmentById = new Map(treatments.map((treatment) => [treatment.id, treatment]));
    const branches = await tx.branch.findMany({
      where: { id: { in: [...new Set(paged.data.map((cycle) => cycle.branchId))] } },
      select: { id: true, name: true },
    });
    const branchName = new Map(branches.map((branch) => [branch.id, branch.name]));
    const responsibleIds = [...new Set(treatments.map((treatment) => treatment.responsibleUserId).filter((value): value is string => Boolean(value)))];
    const responsibles = responsibleIds.length
      ? await tx.user.findMany({ where: { id: { in: responsibleIds } }, select: { id: true, name: true } })
      : [];
    const responsibleName = new Map(responsibles.map((user) => [user.id, user.name]));

    return {
      data: paged.data.map((cycle) => {
        const treatment = treatmentById.get(cycle.treatmentId);
        return {
          id: cycle.id,
          numeric_id: cycle.numericId.toString(),
          status: cycle.status,
          stage_name: stageOf(cycle),
          branch_name: branchName.get(cycle.branchId) ?? null,
          responsible_name: treatment?.responsibleUserId ? (responsibleName.get(treatment.responsibleUserId) ?? null) : null,
          patient_id: treatment?.patientId ?? null,
          patient_name: treatment?.patient.fullName ?? null,
          treatment_id: cycle.treatmentId,
          treatment_numeric_id: treatment?.numericId.toString() ?? null,
          medication_name: treatment ? (treatment.medication.brandName || treatment.medication.genericName || treatment.medication.presentation) : null,
          expected_on: cycle.expectedOn,
          expected_quantity: cycle.expectedQuantity.toString(),
          closed_at: cycle.closedAt,
          created_at: cycle.createdAt,
        };
      }),
      total: paged.total,
      page: paged.page,
      rows: paged.rows,
    };
  });
}
