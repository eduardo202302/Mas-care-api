import { localDateString } from '../domain/localDate.js';
import { logger } from '../infra/logger.js';
import { prisma, withTenant } from '../infra/prisma.js';
import { record } from '../modules/audit/record.js';
import { initialStageId } from '../modules/pipelines/initialStage.js';
import { nextCreatedOrder } from '../modules/cycles/followUp.js';
import { effectiveSettings, systemActor } from './shared.js';

export type CreateDueCyclesSummary = { created: number; treatmentsScanned: number };

const DAY_MS = 86_400_000;

/**
 * Crea en "Creado" la reposición de cada tratamiento cuando llega su fecha de
 * aviso: última dosis menos los «Días de Aviso de Reposición» del propio
 * tratamiento (o los de Parámetros de Tiempo si no tiene). La fecha de venta de
 * la reposición es el día en que se crea. Una reposición ya creada para esa fecha
 * de aviso (abierta, no entregada o cancelada) no se vuelve a crear, así que cancelarla no
 * la resucita al día siguiente (la entregada no cuenta: es la que originó la cobertura).
 */
export async function createDueCycles(options: { now?: Date; organizationId?: string; treatmentId?: string; overdueOnly?: boolean } = {}): Promise<CreateDueCyclesSummary> {
  const now = options.now ?? new Date();
  const total: CreateDueCyclesSummary = { created: 0, treatmentsScanned: 0 };
  const organizations = await prisma.organization.findMany({
    where: { status: 'active', ...(options.organizationId ? { id: options.organizationId } : {}) },
    select: { id: true },
  });
  for (const { id: organizationId } of organizations) {
    try {
      const summary = await withTenant(organizationId, async (tx) => {
        const out: CreateDueCyclesSummary = { created: 0, treatmentsScanned: 0 };
        const treatments = await tx.treatment.findMany({
          where: { status: 'active', ...(options.treatmentId ? { id: options.treatmentId } : {}), coverageEndOn: { not: null }, patient: { is: { archivedAt: null } } },
          select: {
            id: true, branchId: true, patientId: true, coverageEndOn: true, endDate: true,
            noticeLeadDays: true, quantityPerCycle: true, deliveredQuantity: true,
          },
          orderBy: { id: 'asc' },
          take: 2000,
        });
        out.treatmentsScanned = treatments.length;
        if (!treatments.length) return out;
        const actorId = await systemActor(tx, organizationId);
        if (!actorId) return out;
        const stageId = await initialStageId(tx);
        for (const treatment of treatments) {
          const coverageEndOn = treatment.coverageEndOn!;
          const settings = await effectiveSettings(tx, treatment.branchId);
          if (!settings) continue;
          const today = new Date(`${localDateString(now, settings.timezone)}T00:00:00.000Z`);
          const leadDays = treatment.noticeLeadDays ?? settings.noticeLeadDays;
          const suggestedNoticeOn = new Date(coverageEndOn.getTime() - leadDays * DAY_MS);
          if (today < suggestedNoticeOn) continue;
          // Solo las que ya pasaron su última dosis (días restantes en negativo).
          if (options.overdueOnly && coverageEndOn.getTime() >= today.getTime()) continue;
          // El tratamiento termina antes de necesitar otra reposición.
          if (treatment.endDate && treatment.endDate.getTime() <= coverageEndOn.getTime()) continue;
          const existing = await tx.refillCycle.findFirst({
            // Una reposición entregada es la que produjo esta cobertura; no cuenta como la siguiente.
            where: { treatmentId: treatment.id, OR: [{ closedAt: null }, { suggestedNoticeOn, status: { not: 'delivered' } }] },
            select: { id: true },
          });
          if (existing) continue;
          // Las canceladas y de compra externa ya pasaron al histórico: tampoco se recrean para la misma fecha de aviso.
          const archived = await tx.refillCycleH.findFirst({
            where: { treatmentId: treatment.id, suggestedNoticeOn, status: { not: 'delivered' } },
            select: { id: true },
          });
          if (archived) continue;
          const cycle = await tx.refillCycle.create({
            data: {
              organizationId,
              treatmentId: treatment.id,
              branchId: treatment.branchId,
              status: 'to_notify',
              stageId,
              ...await nextCreatedOrder(tx, organizationId, treatment.branchId),
              expectedOn: today,
              expectedQuantity: treatment.deliveredQuantity ?? treatment.quantityPerCycle,
              suggestedNoticeOn,
            },
          });
          await tx.activity.create({
            data: {
              organizationId, patientId: treatment.patientId, treatmentId: treatment.id, cycleId: cycle.id,
              type: 'treatment_updated', body: 'Reposición creada automáticamente por la fecha de aviso',
              metadata: { created_cycle_id: cycle.id, status: 'to_notify', auto_generated: true, notice_lead_days: leadDays },
              authorId: actorId,
            },
          });
          await record(tx, { organizationId, actorId, action: 'cycle.auto_create', subjectId: cycle.id });
          out.created += 1;
        }
        return out;
      });
      total.created += summary.created;
      total.treatmentsScanned += summary.treatmentsScanned;
    } catch (error) {
      logger.error({ err: error, organizationId }, 'creating due cycles failed');
    }
  }
  return total;
}
