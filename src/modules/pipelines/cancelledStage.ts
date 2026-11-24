import type { Prisma } from '@prisma/client';
import { ApiError } from '../../infra/errors.js';
import { defaultStageOf } from './initialStage.js';

type Tx = Prisma.TransactionClient;

/** Nombre de la etapa en la que está (o caería) una reposición con ese estado y etapa. */
export async function stageNameFor(tx: Tx, status: string, stageId: string | null): Promise<string | null> {
  const column = status === 'delivered' || status === 'not_picked_up' ? 'closed' : status;
  const stages = await tx.pipelineStage.findMany({
    where: { pipeline: { key: 'refill_cycles' }, systemStatus: column },
    orderBy: { position: 'asc' },
    select: { id: true, name: true, isInitial: true },
  });
  return (stages.find((stage) => stage.id === stageId) ?? defaultStageOf(stages))?.name ?? null;
}

export async function isInCancelledStage(tx: Tx, cycle: { status: string; stageId: string | null }): Promise<boolean> {
  return (await stageNameFor(tx, cycle.status, cycle.stageId))?.trim().toLowerCase() === 'cancelado';
}

/** Una reposición en la etapa «Cancelado» no avanza a Preparado, Compra Externa ni Entregado. */
export async function assertNotCancelled(tx: Tx, cycle: { status: string; stageId: string | null }) {
  if (await isInCancelledStage(tx, cycle)) {
    throw new ApiError(400, 'CYCLE_STAGE_CANCELLED', 'Una reposición en «Cancelado» no puede pasar a Preparado, Compra Externa ni Entregado.');
  }
}
