import type { Prisma } from '@prisma/client';
import { logger } from '../infra/logger.js';
import { prisma, withTenant } from '../infra/prisma.js';
import { stageWhere } from '../modules/board/service.js';

type Tx = Prisma.TransactionClient;

export type ArchiveCyclesSummary = { archived: number; organizations: number };

/** Etapas del tablero cuyas reposiciones pasan al histórico (se buscan por nombre, sin distinguir mayúsculas). */
const ARCHIVED_STAGE_NAMES = new Set(['cancelado', 'compra externa', 'entregado paciente']);
const BATCH_SIZE = 200;
const MAX_BATCHES_PER_ORGANIZATION = 50;

/** Tablas hijas de la reposición que se copian al histórico: [tabla, columna que apunta a la reposición]. */
const CHILD_TABLES: ReadonlyArray<readonly [string, string]> = [
  ['cycle_status_events', 'cycle_id'],
  ['deliveries', 'cycle_id'],
  ['outbox_messages', 'cycle_id'],
  ['notices', 'cycle_id'],
  ['whatsapp_inbound', 'cycle_id'],
  ['activities', 'cycle_id'],
  ['tasks', 'cycle_id'],
];

const columnCache = new Map<string, string[]>();

/** Columnas que existen en la tabla y en su copia `_h`; así una columna nueva que aún no esté en la copia no rompe el job. */
async function sharedColumns(tx: Tx, table: string): Promise<string[]> {
  const cached = columnCache.get(table);
  if (cached) return cached;
  const rows = await tx.$queryRawUnsafe<{ table_name: string; column_name: string }[]>(
    `SELECT table_name, column_name FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name IN ($1, $2)`,
    table,
    `${table}_h`,
  );
  const original = new Set(rows.filter((row) => row.table_name === table).map((row) => row.column_name));
  const columns = rows.filter((row) => row.table_name === `${table}_h` && original.has(row.column_name)).map((row) => row.column_name);
  columnCache.set(table, columns);
  return columns;
}

async function copyToHistory(tx: Tx, table: string, whereColumn: string, ids: string[]): Promise<void> {
  const columns = (await sharedColumns(tx, table)).map((column) => `"${column}"`).join(', ');
  await tx.$executeRawUnsafe(
    `INSERT INTO "${table}_h" (${columns}) SELECT ${columns} FROM "${table}" WHERE "${whereColumn}" = ANY($1::text[]) ON CONFLICT DO NOTHING`,
    ids,
  );
}

async function archivedStageWhere(tx: Tx): Promise<Prisma.RefillCycleWhereInput | null> {
  const stages = await tx.pipelineStage.findMany({
    where: { pipeline: { key: 'refill_cycles' } },
    select: { id: true, name: true },
  });
  const targets = stages.filter((stage) => ARCHIVED_STAGE_NAMES.has(stage.name.trim().toLowerCase()));
  if (!targets.length) return null;
  return { OR: await Promise.all(targets.map((stage) => stageWhere(tx, stage.id))) };
}

/** Pasa un lote al histórico dentro de la transacción del tenant y devuelve cuántas reposiciones movió. */
export async function archiveBatch(tx: Tx, limit = BATCH_SIZE): Promise<number> {
  const where = await archivedStageWhere(tx);
  if (!where) return 0;
  const cycles = await tx.refillCycle.findMany({ where, select: { id: true }, orderBy: { id: 'asc' }, take: limit });
  if (!cycles.length) return 0;
  const ids = cycles.map((cycle) => cycle.id);

  await copyToHistory(tx, 'refill_cycles', 'id', ids);
  for (const [table, column] of CHILD_TABLES) await copyToHistory(tx, table, column, ids);

  // Las entregas bloquean el borrado de la reposición (llave foránea Restrict): primero ellas.
  await tx.delivery.deleteMany({ where: { cycleId: { in: ids } } });
  const deleted = await tx.refillCycle.deleteMany({ where: { id: { in: ids } } });
  if (deleted.count !== ids.length) throw new Error(`Se esperaban ${ids.length} reposiciones borradas y fueron ${deleted.count}`);
  return ids.length;
}

/**
 * Mueve al histórico (tablas `_h`, con el mismo id y los mismos datos) las reposiciones que están en las etapas
 * «Cancelado», «Entregado Paciente» y «Compra Externa», junto con sus datos hijos, y las borra de las tablas
 * originales. Cada lote es una sola transacción: si algo falla no se pierde ni se duplica nada.
 *
 * Las actividades y tareas no se borran (son del historial del paciente): se copian y, al borrarse la reposición,
 * quedan sin vínculo en la tabla original.
 */
export async function archiveCycles(options: { organizationId?: string } = {}): Promise<ArchiveCyclesSummary> {
  const total: ArchiveCyclesSummary = { archived: 0, organizations: 0 };
  const organizations = await prisma.organization.findMany({
    where: { status: 'active', ...(options.organizationId ? { id: options.organizationId } : {}) },
    select: { id: true },
  });
  for (const { id: organizationId } of organizations) {
    try {
      for (let batch = 0; batch < MAX_BATCHES_PER_ORGANIZATION; batch += 1) {
        const moved = await withTenant(organizationId, (tx) => archiveBatch(tx));
        total.archived += moved;
        if (moved < BATCH_SIZE) break;
      }
      total.organizations += 1;
    } catch (error) {
      logger.error({ err: error, organizationId }, 'archiving cycles failed');
    }
  }
  return total;
}
