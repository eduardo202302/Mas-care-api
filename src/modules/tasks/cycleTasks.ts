import type { Prisma } from '@prisma/client';
import { activeTaskStatuses } from '../../schemas/task.js';

/**
 * Cuando una reposición se entrega sus tareas abiertas se completan (y la alerta activa del
 * paciente, aunque no esté ligada a esta reposición), y cuando se cancela se cancelan las de la
 * reposición. Cualquier otro estado de la reposición no toca sus tareas.
 */
export async function settleCycleTasks(
  tx: Prisma.TransactionClient,
  tenant: NonNullable<Express.Request['tenant']>,
  cycleId: string,
  cycleStatus: string,
) {
  const outcome = cycleStatus === 'delivered' ? 'done' : cycleStatus === 'cancelled' ? 'cancelled' : null;
  if (!outcome) return;
  const cycle = outcome === 'done'
    ? await tx.refillCycle.findFirst({ where: { id: cycleId }, select: { treatment: { select: { patientId: true } } } })
    : null;
  const patientId = cycle?.treatment.patientId;
  const tasks = await tx.task.findMany({
    where: {
      status: { in: [...activeTaskStatuses] },
      OR: [{ cycleId }, ...(patientId ? [{ patientId, isAlert: true }] : [])],
    },
    select: { id: true, status: true, title: true, patientId: true, treatmentId: true },
  });
  for (const task of tasks) {
    await tx.task.update({
      where: { organizationId_id: { organizationId: tenant.organizationId, id: task.id } },
      data: outcome === 'done'
        ? { status: 'done', completedAt: new Date(), completedBy: tenant.userId }
        : { status: 'cancelled', completedAt: null, completedBy: null },
    });
    await tx.taskEvent.create({
      data: {
        organizationId: tenant.organizationId,
        taskId: task.id,
        type: 'status_changed',
        metadata: { from: task.status, to: outcome },
        authorId: tenant.userId,
      } as Prisma.TaskEventUncheckedCreateInput,
    });
    if (outcome === 'done' && task.patientId) {
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: task.patientId,
          treatmentId: task.treatmentId,
          cycleId,
          type: 'task',
          body: task.title,
          metadata: { task_id: task.id, status: 'done' },
          authorId: tenant.userId,
        },
      });
    }
  }
}
