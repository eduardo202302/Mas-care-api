import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { withTenant } from '../../infra/prisma.js';
import { resolveTenant } from '../../infra/tenant.js';
import { defaultStageOf } from './initialStage.js';

export const pipelinesRouter = Router();
pipelinesRouter.use(resolveTenant);

type Tx = Prisma.TransactionClient;
const KEY = 'refill_cycles';

const defaults = [
  // "Creado" es la columna de entrada del tablero: toda reposición nueva empieza ahí.
  { systemStatus: 'to_notify', name: 'Pendiente', color: '#0891b2', isInitial: true },
  { systemStatus: 'notified', name: 'Avisado', color: '#d97706' },
  { systemStatus: 'confirmed', name: 'Confirmado', color: '#0d9488' },
  { systemStatus: 'confirmed', name: 'Cancelado', color: '#dc2626' },
  { systemStatus: 'prepared', name: 'Preparado', color: '#7c3aed' },
  { systemStatus: 'prepared', name: 'Entregado a Mensajero', color: '#2563eb' },
  { systemStatus: 'prepared', name: 'Retiro Cliente', color: '#475569' },
  // Única etapa de cierre: una reposición solo queda cerrada aquí.
  { systemStatus: 'closed', name: 'Entregado Cliente', color: '#16a34a' },
  { systemStatus: 'prepared', name: 'Compra Externa', color: '#0284c7' },
] as const;

/** Board column a cycle sits in; `closed` groups delivered and not-picked-up. Cancelled cycles have none. */
export const columnOf = (status: string) => (status === 'delivered' || status === 'not_picked_up' ? 'closed' : status === 'cancelled' ? null : status);

/**
 * Cycles per stage. A cycle belongs to the stage it points at when that stage is under the cycle's current
 * column; otherwise (no stage, or a stale one from before a status change) to the default stage of its column.
 */
async function stageCounts(tx: Tx, stages: { id: string; systemStatus: string; isInitial: boolean }[]) {
  const groups = await tx.refillCycle.groupBy({ by: ['status', 'stageId'], _count: { _all: true } });
  const counts: Record<string, number> = {};
  for (const { status, stageId, _count } of groups) {
    const column = columnOf(status);
    if (!column) continue;
    const chosen = stages.find((stage) => stage.id === stageId && stage.systemStatus === column) ?? defaultStageOf(stages.filter((stage) => stage.systemStatus === column));
    if (chosen) counts[chosen.id] = (counts[chosen.id] ?? 0) + _count._all;
  }
  return counts;
}

async function load(tx: Tx, organizationId: string) {
  let pipeline = await tx.pipeline.findFirst({ where: { key: KEY }, include: { stages: { orderBy: { position: 'asc' } } } });
  if (!pipeline) {
    pipeline = await tx.pipeline.create({
      data: {
        organizationId, key: KEY, name: 'Ciclos de reposición', description: 'Seguimiento de cada reposición de medicamentos.',
        stages: { create: defaults.map((stage, position) => ({ organizationId, ...stage, position })) },
      },
      include: { stages: { orderBy: { position: 'asc' } } },
    });
  }
  const counts = await stageCounts(tx, pipeline.stages);
  return {
    id: pipeline.id,
    key: pipeline.key,
    name: pipeline.name,
    description: pipeline.description,
    stages: pipeline.stages.map((stage) => ({
      id: stage.id,
      system_status: stage.systemStatus,
      name: stage.name,
      description: stage.description,
      color: stage.color,
      position: stage.position,
      is_initial: stage.isInitial,
      cycle_count: counts[stage.id] ?? 0,
    })),
  };
}

// Las etapas son fijas (las de `defaults`): solo se leen, nadie las edita.
pipelinesRouter.get('/refill-cycles', async (req, res) => {
  const tenant = req.tenant!;
  res.json(await withTenant(tenant.organizationId, (tx) => load(tx, tenant.organizationId)));
});
