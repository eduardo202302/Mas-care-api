import type { Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

/**
 * Etapa inicial ("Creado") del tablero de reposiciones: donde empieza toda
 * reposición nueva antes de pasar por los demás estados. Es `null` si la
 * organización la borró; entonces la reposición entra en la etapa de siempre.
 */
export async function initialStageId(tx: Tx): Promise<string | null> {
  const stage = await tx.pipelineStage.findFirst({
    where: { isInitial: true, systemStatus: 'to_notify', pipeline: { key: 'refill_cycles' } },
    orderBy: { position: 'asc' },
    select: { id: true },
  });
  return stage?.id ?? null;
}

/** Todas las etapas iniciales: si una organización tiene más de una, las reposiciones en cualquiera cuentan como "Creado". */
export async function initialStageIds(tx: Tx): Promise<string[]> {
  const stages = await tx.pipelineStage.findMany({
    where: { isInitial: true, systemStatus: 'to_notify', pipeline: { key: 'refill_cycles' } },
    select: { id: true },
  });
  return stages.map((stage) => stage.id);
}

/**
 * Etapa por defecto de una columna (la de las reposiciones sin etapa): la primera
 * que no es la inicial, porque a "Creado" solo llegan las reposiciones nuevas.
 * Recibe las etapas de UNA columna ya ordenadas por posición.
 */
export function defaultStageOf<T extends { isInitial: boolean }>(stagesOfColumn: readonly T[]): T | undefined {
  return stagesOfColumn.find((stage) => !stage.isInitial) ?? stagesOfColumn[0];
}
