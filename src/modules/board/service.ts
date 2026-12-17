import type { Prisma } from '@prisma/client';
import { customFilter } from '../custom-properties/service.js';
import { addDays, deriveCoverage, subtractDays, toDateOnly } from '../../domain/coverage.js';
import { boardColumns, type BoardColumn } from '../../domain/cycleTransitions.js';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { ApiError } from '../../infra/errors.js';
import { withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds } from '../../lib/search.js';
import { findOrCreateSetting } from '../../infra/settings.js';
import { paginate } from '../../infra/pagination.js';
import type { z } from 'zod';
import type { boardColumnsQuery, boardQuery, cycleListQuery } from '../../schemas/board.js';
import { defaultStageOf, initialStageIds } from '../pipelines/initialStage.js';

type Tx = Prisma.TransactionClient;
type Tenant = NonNullable<Express.Request['tenant']>;
type BoardFilters = z.infer<typeof boardQuery>;
type BoardListFilters = z.infer<typeof boardColumnsQuery>;

export type BoardSettings = {
  dueSoonDays: number;
  upcomingDays: number;
  prescriptionWarningDays: number;
};

export function settingsFor(tx: Tx, organizationId: string) {
  return findOrCreateSetting(tx, organizationId);
}

export const dateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);
export const todayOnly = () => toDateOnly(new Date());

const cardInclude = {
  branch: { select: { id: true, name: true, labelColor: true } },
  createdBy: { select: { id: true, name: true } },
  treatment: {
    select: {
      id: true,
      patientId: true,
      medicationId: true,
      presentation: true,
      responsibleUserId: true,
      customValues: true,
      responsibleUser: { select: { id: true, name: true } },
      status: true,
      startDate: true,
      quantityPerCycle: true,
      dosePerIntake: true,
      intakesPerDay: true,
      coverageEndOn: true,
      coverageManuallyAdjusted: true,
      prescriptionExpiresOn: true,
      lastDeliveryOn: true,
      patient: { select: { id: true, fullName: true } },
      medication: {
        select: {
          id: true,
          brandName: true,
          genericName: true,
          activeIngredient: true,
          presentation: true,
        },
      },
    },
  },
  _count: { select: { deliveries: true } },
} satisfies Prisma.RefillCycleInclude;

export type BoardCycle = Prisma.RefillCycleGetPayload<{ include: typeof cardInclude }>;

/**
 * Board and table share this order so both views always show the same cycles
 * in the same sequence. `status` is constant inside an open column; it only
 * groups the closed column (delivered before not_picked_up). Null positions
 * mean "not manually ordered" and sort last, after which expected_on applies.
 */
export const cardOrderBy: Prisma.RefillCycleOrderByWithRelationInput[] = [
  { status: 'asc' },
  { boardPosition: { sort: 'asc', nulls: 'last' } },
  { expectedOn: 'asc' },
  { id: 'asc' },
];

const tableOrderBy: Prisma.RefillCycleOrderByWithRelationInput[] = [{ createdAt: 'desc' }, { id: 'desc' }];

export function medicationName(medication: BoardCycle['treatment']['medication']): string {
  return medication.brandName ?? medication.genericName ?? medication.activeIngredient ?? medication.presentation;
}

export function stockKey(branchId: string, medicationId: string): string {
  return `${branchId}:${medicationId}`;
}

export async function loadStockMarks(tx: Tx, cycles: readonly BoardCycle[]) {
  const branchIds = [...new Set(cycles.map((cycle) => cycle.branchId))];
  const medicationIds = [...new Set(cycles.map((cycle) => cycle.treatment.medicationId))];
  if (!branchIds.length || !medicationIds.length) return new Map<string, { level: string; reviewedAt: Date; reviewedBy: string }>();
  const marks = await tx.medicationStockMark.findMany({
    where: { branchId: { in: branchIds }, medicationId: { in: medicationIds } },
    select: { branchId: true, medicationId: true, level: true, reviewedAt: true, reviewedBy: true },
  });
  return new Map(marks.map((mark) => [stockKey(mark.branchId, mark.medicationId), mark]));
}

export function presentCard(
  cycle: BoardCycle,
  settings: BoardSettings,
  stock: { level: string; reviewedAt: Date; reviewedBy: string } | undefined,
  today: Date,
) {
  const treatment = cycle.treatment;
  const coverage = deriveCoverage(
    {
      status: treatment.status,
      startDate: treatment.startDate,
      quantityPerCycle: treatment.quantityPerCycle.toString(),
      dosePerIntake: treatment.dosePerIntake.toString(),
      intakesPerDay: treatment.intakesPerDay.toString(),
      coverageEndOn: treatment.coverageEndOn,
      coverageManuallyAdjusted: treatment.coverageManuallyAdjusted,
      prescriptionExpiresOn: treatment.prescriptionExpiresOn,
      lastDeliveryOn: treatment.lastDeliveryOn,
    },
    { status: cycle.status, hasDelivery: cycle._count.deliveries > 0 },
    today,
    {
      dueSoonDays: settings.dueSoonDays,
      upcomingDays: settings.upcomingDays,
      prescriptionWarningDays: settings.prescriptionWarningDays,
    },
  );
  return {
    cycle_id: cycle.id,
    numeric_id: cycle.numericId.toString(),
    treatment_id: treatment.id,
    version: cycle.version,
    status: cycle.status,
    stage_id: cycle.stageId,
    priority: cycle.priority,
    type: cycle.type,
    created_at: cycle.createdAt.toISOString(),
    created_order: cycle.createdOrder,
    pending_dose_schedule: (cycle.pendingDoseSchedule ?? null) as Record<string, string> | null,
    treatment_custom_values: treatment.customValues,
    treatment_status: treatment.status,
    patient: { id: treatment.patient.id, nombre: treatment.patient.fullName, full_name: treatment.patient.fullName },
    medication: {
      id: treatment.medication.id,
      nombre: medicationName(treatment.medication),
      name: medicationName(treatment.medication),
      presentacion: treatment.presentation ?? treatment.medication.presentation,
      presentation: treatment.presentation ?? treatment.medication.presentation,
    },
    expected_on: cycle.expectedOn.toISOString().slice(0, 10),
    expected_quantity: cycle.expectedQuantity.toString(),
    derived_status: coverage.status,
    days_remaining: coverage.daysRemaining,
    prescription_flag: coverage.prescriptionFlag,
    responsible_user_id: treatment.responsibleUserId,
    responsible: treatment.responsibleUser
      ? {
        id: treatment.responsibleUser.id,
        nombre: treatment.responsibleUser.name,
        name: treatment.responsibleUser.name,
      }
      : null,
    created_by: cycle.createdBy ? { id: cycle.createdBy.id, nombre: cycle.createdBy.name } : null,
    branch: { id: cycle.branch.id, nombre: cycle.branch.name, name: cycle.branch.name, label_color: cycle.branch.labelColor },
    stock_level: stock?.level ?? null,
    stock_reviewed_at: stock?.reviewedAt.toISOString() ?? null,
    board_position: cycle.boardPosition,
    closed_at: cycle.closedAt?.toISOString() ?? null,
    last_delivery_on: treatment.lastDeliveryOn ? treatment.lastDeliveryOn.toISOString().slice(0, 10) : null,
  };
}

/** Mensajero de una reposición: cuándo se le asignó el pedido y cuándo lo entregó al paciente. */
export type CardCourier = { name: string; assigned_at: string; delivered_at: string | null };
export type PresentedCard = ReturnType<typeof presentCard> & { courier?: CardCourier | null };

async function loadDeliveredCouriers(tx: Tx, cycles: readonly BoardCycle[]) {
  const cycleIds = cycles.map((cycle) => cycle.id);
  const couriers = new Map<string, CardCourier>();
  if (!cycleIds.length) return couriers;
  const events = await tx.cycleStatusEvent.findMany({
    where: { cycleId: { in: cycleIds }, toState: { in: ['entregado_mensajero', 'entregado_cliente'] } },
    orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
    select: { cycleId: true, toState: true, deliveredBy: true, deliveredAt: true, occurredAt: true },
  });
  const deliveredAt = new Map<string, Date>();
  for (const event of events) {
    if (event.toState === 'entregado_cliente' && !deliveredAt.has(event.cycleId)) deliveredAt.set(event.cycleId, event.deliveredAt ?? event.occurredAt);
  }
  for (const event of events) {
    if (event.toState !== 'entregado_mensajero' || !event.deliveredBy || couriers.has(event.cycleId)) continue;
    couriers.set(event.cycleId, {
      name: event.deliveredBy,
      assigned_at: (event.deliveredAt ?? event.occurredAt).toISOString(),
      delivered_at: deliveredAt.get(event.cycleId)?.toISOString() ?? null,
    });
  }
  return couriers;
}

export async function presentCycleCards(
  tx: Tx,
  cycles: readonly BoardCycle[],
  settings: BoardSettings,
  today: Date,
): Promise<PresentedCard[]> {
  const stock = await loadStockMarks(tx, cycles);
  const couriers = await loadDeliveredCouriers(tx, cycles);
  return cycles.map((cycle) => {
    const card: PresentedCard = presentCard(
      cycle,
      settings,
      stock.get(stockKey(cycle.branchId, cycle.treatment.medicationId)),
      today,
    );
    const courier = couriers.get(cycle.id);
    return courier ? { ...card, courier } : card;
  });
}

export async function loadCycleCard(
  tx: Tx,
  tenant: Tenant,
  cycleId: string,
  settings: BoardSettings,
  today: Date,
): Promise<PresentedCard | null> {
  const cycle = await tx.refillCycle.findFirst({ where: { id: cycleId, ...await branchScope(tx, tenant) }, include: cardInclude });
  if (!cycle) return null;
  return (await presentCycleCards(tx, [cycle], settings, today))[0] ?? null;
}

export async function branchScope(tx: Tx, tenant: Tenant): Promise<Prisma.RefillCycleWhereInput> {
  const ids = await accessibleBranchIds(tx, tenant);
  const conditions: Prisma.RefillCycleWhereInput[] = [];
  if (ids !== null) conditions.push({ branchId: { in: ids } });
  // Sin el permiso de ver todas las reposiciones, solo las de los tratamientos de los que es responsable.
  if (!tenant.permissions.has('cycles:view-all')) conditions.push({ treatment: { is: { responsibleUserId: tenant.userId } } });
  return conditions.length ? { AND: conditions } : {};
}

type DerivedContext = { today: Date; dueLimit: Date; upcomingLimit: Date };

function derivedConditions(context: DerivedContext) {
  const vencido: Prisma.RefillCycleWhereInput = {
    treatment: { is: { status: 'active', coverageEndOn: { lt: context.today } } },
  };
  const vencePronto: Prisma.RefillCycleWhereInput = {
    treatment: { is: { status: 'active', coverageEndOn: { gte: context.today, lte: context.dueLimit } } },
  };
  const retiroPendiente: Prisma.RefillCycleWhereInput = {
    AND: [
      { status: 'prepared' },
      { deliveries: { none: {} } },
      { treatment: { is: { status: 'active' } } },
      {
        OR: [
          { treatment: { is: { coverageEndOn: null } } },
          { treatment: { is: { coverageEndOn: { gt: context.dueLimit } } } },
        ],
      },
    ],
  };
  const proximaReposicion: Prisma.RefillCycleWhereInput = {
    AND: [
      { treatment: { is: { status: 'active', coverageEndOn: { gt: context.dueLimit, lte: context.upcomingLimit } } } },
      { NOT: { status: 'prepared', deliveries: { none: {} } } },
    ],
  };
  return { vencido, vencePronto, retiroPendiente, proximaReposicion };
}

/** SQL translation of deriveStatus, so filtering and counts stay in the database. */
export function derivedWhere(status: string, context: DerivedContext): Prisma.RefillCycleWhereInput {
  const conditions = derivedConditions(context);
  switch (status) {
    case 'vencido':
      return conditions.vencido;
    case 'vence_pronto':
      return conditions.vencePronto;
    case 'retiro_pendiente':
      return conditions.retiroPendiente;
    case 'proxima_reposicion':
      return conditions.proximaReposicion;
    case 'al_dia':
      return {
        AND: [
          { treatment: { is: { status: 'active' } } },
          { NOT: { OR: [conditions.vencido, conditions.vencePronto, conditions.retiroPendiente, conditions.proximaReposicion] } },
        ],
      };
    default:
      return {};
  }
}

export function derivedContext(settings: BoardSettings, today = todayOnly()): DerivedContext {
  return {
    today,
    dueLimit: addDays(today, settings.dueSoonDays),
    upcomingLimit: addDays(today, settings.upcomingDays),
  };
}

export async function baseWhere(
  tx: Tx,
  tenant: Tenant,
  filters: BoardFilters,
  context: DerivedContext,
): Promise<Prisma.RefillCycleWhereInput> {
  const scoped = await branchScope(tx, tenant);
  const treatment: Prisma.TreatmentWhereInput = {};
  if (filters.responsible_user_id) treatment.responsibleUserId = filters.responsible_user_id;
  if (filters.medication_id) treatment.medicationId = filters.medication_id;
  if (filters.q) treatment.patientId = { in: await accentInsensitiveIds(tx, 'patients', ['full_name'], filters.q) };
  const expectedOn: Prisma.DateTimeFilter = {};
  if (filters.expected_from) expectedOn.gte = dateOnly(filters.expected_from);
  if (filters.expected_to) expectedOn.lte = dateOnly(filters.expected_to);

  const and: Prisma.RefillCycleWhereInput[] = [scoped];
  if (filters.branch_id) and.push({ branchId: filters.branch_id });
  if (Object.keys(treatment).length) and.push({ treatment: { is: treatment } });
  if (Object.keys(expectedOn).length) and.push({ expectedOn });
  if (filters.created_by_user_id) and.push({ createdByUserId: filters.created_by_user_id });
  if (filters.expected_except) and.push({ NOT: { expectedOn: dateOnly(filters.expected_except) } });
  if (filters.created_from || filters.created_to) {
    // El día se cuenta en la hora del usuario: medianoche local = medianoche UTC + desfase.
    const shift = (filters.tz_offset ?? 0) * 60_000;
    and.push({
      createdAt: {
        ...(filters.created_from ? { gte: new Date(dateOnly(filters.created_from).getTime() + shift) } : {}),
        ...(filters.created_to ? { lt: new Date(dateOnly(filters.created_to).getTime() + shift + 86_400_000) } : {}),
      },
    });
  }
  if (filters.derived_status) and.push(derivedWhere(filters.derived_status, context));
  return { AND: and };
}

/** Entregado/No entregado muestra solo lo cerrado hoy, salvo que se pida un rango de fechas de cierre o de venta. */
export function closedWindow(
  filters: { closed_from?: string | undefined; closed_to?: string | undefined; expected_from?: string | undefined; expected_to?: string | undefined },
  today: Date,
): Prisma.DateTimeFilter {
  if (!filters.closed_from && !filters.closed_to) {
    return filters.expected_from || filters.expected_to ? { gte: new Date(0) } : { gte: today };
  }
  return {
    ...(filters.closed_from ? { gte: dateOnly(filters.closed_from) } : {}),
    ...(filters.closed_to ? { lt: addDays(dateOnly(filters.closed_to), 1) } : {}),
  };
}

export function columnWhere(
  column: BoardColumn,
  base: Prisma.RefillCycleWhereInput,
  today = todayOnly(),
  closedAt: Prisma.DateTimeFilter = { gte: today },
): Prisma.RefillCycleWhereInput {
  if (column === 'closed') {
    return {
      AND: [
        base,
        { status: { in: ['delivered', 'not_picked_up'] } },
        { closedAt },
      ],
    };
  }
  return { AND: [base, { status: column }] };
}

/** Carril del tablero: una columna de estado, o "created" ("Creado": todas las reposiciones del estado inicial; sustituye a la columna "Por avisar"). */
export const CREATED_LANE = 'created';
export type BoardLane = BoardColumn | typeof CREATED_LANE;

export function isBoardColumn(value: string): value is BoardLane {
  return value === CREATED_LANE || (boardColumns as readonly string[]).includes(value);
}

/** Filtro de un carril: "Creado" reúne todo el estado inicial (sin importar su etapa). */
function laneWhere(
  lane: BoardLane,
  base: Prisma.RefillCycleWhereInput,
  today: Date,
  closedAt: Prisma.DateTimeFilter,
): Prisma.RefillCycleWhereInput {
  if (lane === CREATED_LANE) return columnWhere('to_notify', base, today);
  return columnWhere(lane, base, today, closedAt);
}

export async function boardData(
  tenant: Tenant,
  filters: BoardFilters,
  perColumn = 30,
) {
  return withTenant(tenant.organizationId, async (tx) => {
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    const context = derivedContext(settings, today);
    const base = await baseWhere(tx, tenant, filters, context);
    const initialIds = await initialStageIds(tx);
    // Con etapa inicial ("Creado") ese carril reemplaza a "Por avisar"; sin ella, queda la columna de estado.
    const lanes: BoardLane[] = initialIds.length ? [CREATED_LANE, ...boardColumns.filter((column) => column !== 'to_notify')] : [...boardColumns];
    const columns = await Promise.all(lanes.map(async (column) => {
      const where = laneWhere(column, base, today, closedWindow(filters, today));
      const [count, dueToday, overdue, dueSoon, rows] = await Promise.all([
        tx.refillCycle.count({ where }),
        tx.refillCycle.count({ where: { AND: [where, { expectedOn: { lte: today } }] } }),
        tx.refillCycle.count({ where: { AND: [where, { expectedOn: { lt: today } }] } }),
        tx.refillCycle.count({ where: { AND: [where, { expectedOn: { gte: today, lte: addDays(today, 3) } }] } }),
        tx.refillCycle.findMany({
          where,
          include: cardInclude,
          orderBy: cardOrderBy,
          take: perColumn,
        }),
      ]);
      return [column, {
        column,
        count,
        due_today_count: dueToday,
        overdue_count: overdue,
        due_soon_count: dueSoon,
        cards: await presentCycleCards(tx, rows, settings, today),
      }] as const;
    }));
    const closedCards = columns.reduce((total, [, column]) => total + (column.column === 'closed' ? column.count : 0), 0);
    return {
      generated_at: new Date().toISOString(),
      filters,
      columns: Object.fromEntries(columns.map(([key, value]) => [key, value])),
      totals: {
        open: columns.reduce((total, [key, column]) => total + (key === 'closed' ? 0 : column.count), 0),
        closed: closedCards,
      },
    };
  });
}

export async function columnData(
  tenant: Tenant,
  column: BoardLane,
  query: BoardListFilters,
) {
  return withTenant(tenant.organizationId, async (tx) => {
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    const context = derivedContext(settings, today);
    const base = await baseWhere(tx, tenant, query, context);
    const where = laneWhere(column, base, today, closedWindow(query, today));
    const rows = await tx.refillCycle.findMany({
      where,
      include: cardInclude,
      orderBy: cardOrderBy,
      take: query.limit + 1,
      ...(query.cursor ? { cursor: { organizationId_id: { organizationId: tenant.organizationId, id: query.cursor } }, skip: 1 } : {}),
    });
    const hasMore = rows.length > query.limit;
    const page = hasMore ? rows.slice(0, query.limit) : rows;
    const data = await presentCycleCards(tx, page, settings, today);
    return {
      status: column,
      data,
      next_cursor: hasMore ? data.at(-1)!.cycle_id : null,
    };
  });
}

const dayRange = (from?: string, to?: string) => ({
  ...(from ? { gte: dateOnly(from) } : {}),
  ...(to ? { lte: new Date(dateOnly(to).getTime() + 86_399_999) } : {}),
});

/** Table-only filters. Association sets combine with `match`; dates always narrow (AND). */
function tableExtraWhere(query: z.infer<typeof cycleListQuery>): Prisma.RefillCycleWhereInput[] {
  const and: Prisma.RefillCycleWhereInput[] = [];
  if (query.activity_from || query.activity_to) {
    // "some activity in the range": the cycle was touched between the two dates.
    and.push({ activities: { some: { occurredAt: dayRange(query.activity_from, query.activity_to) } } });
  }
  if (query.coverage_from || query.coverage_to) and.push({ treatment: { is: { coverageEndOn: dayRange(query.coverage_from, query.coverage_to) } } });
  const sets: Prisma.RefillCycleWhereInput[] = [];
  if (query.patient_ids) sets.push({ treatment: { is: { patientId: { in: query.patient_ids } } } });
  if (query.medication_ids) sets.push({ treatment: { is: { medicationId: { in: query.medication_ids } } } });
  if (query.branch_ids) sets.push({ branchId: { in: query.branch_ids } });
  if (query.responsible_ids) sets.push({ treatment: { is: { responsibleUserId: { in: query.responsible_ids } } } });
  if (query.treatment_ids) sets.push({ treatmentId: { in: query.treatment_ids } });
  if (sets.length) and.push(query.match === 'or' ? { OR: sets } : { AND: sets });
  return and;
}

const sortMap: Record<string, (dir: 'asc' | 'desc') => Prisma.RefillCycleOrderByWithRelationInput> = {
  expected_on: (dir) => ({ expectedOn: dir }),
  created_at: (dir) => ({ createdAt: dir }),
  coverage_end_on: (dir) => ({ treatment: { coverageEndOn: dir } }),
  // shortcut: the derived status follows days to coverage end, so it sorts by that date. Upgrade if derived statuses stop being date-driven.
  derived_status: (dir) => ({ treatment: { coverageEndOn: dir } }),
  status: (dir) => ({ status: dir }),
  patient: (dir) => ({ treatment: { patient: { fullName: dir } } }),
  medication: (dir) => ({ treatment: { medication: { genericName: dir } } }),
};

/**
 * The table (unlike the kanban board) always groups by branch first, so a
 * multi-branch user reads one sucursal at a time; any user sort applies
 * within that grouping.
 */
function tableOrder(sort?: string[]): Prisma.RefillCycleOrderByWithRelationInput[] {
  const rest: Prisma.RefillCycleOrderByWithRelationInput[] = !sort?.length ? tableOrderBy : [...sort.map((part) => {
    const [field, dir] = part.split(':') as [string, 'asc' | 'desc'];
    return sortMap[field]!(dir);
  }), { id: 'asc' as const }];
  return [{ branchId: 'asc' as const }, ...rest];
}

/**
 * Cycles in one stage. A cycle is in a stage when it points at it from the stage's column, or when it is the
 * column's default stage and the cycle points at nothing (or at a stage of another column).
 */
export async function stageWhere(tx: Tx, stageId: string): Promise<Prisma.RefillCycleWhereInput> {
  const stage = await tx.pipelineStage.findFirst({ where: { id: stageId } });
  if (!stage) throw new ApiError(400, 'UNKNOWN_STAGE', 'Etapa desconocida');
  const siblings = await tx.pipelineStage.findMany({ where: { pipelineId: stage.pipelineId, systemStatus: stage.systemStatus }, orderBy: { position: 'asc' }, select: { id: true, isInitial: true } });
  const statuses = stage.systemStatus === 'closed' ? ['delivered', 'not_picked_up'] : [stage.systemStatus];
  const inColumn = { status: { in: statuses as ('delivered' | 'not_picked_up')[] } };
  if (defaultStageOf(siblings)?.id !== stage.id) return { AND: [inColumn, { stageId: stage.id }] };
  return { AND: [inColumn, { OR: [{ stageId: null }, { stageId: stage.id }, { stageId: { notIn: siblings.map((item) => item.id) } }] }] };
}

/**
 * Cycles per board stage under the table's own filters (branch, search, ...),
 * so the stage buttons add up to what the table shows. A cycle counts in the
 * stage it points at when that stage is in its column, else in the column's first stage.
 */
async function countByStage(tx: Tx, where: Prisma.RefillCycleWhereInput) {
  const stages = await tx.pipelineStage.findMany({
    where: { pipeline: { key: 'refill_cycles' } },
    orderBy: { position: 'asc' },
    select: { id: true, systemStatus: true, isInitial: true },
  });
  const groups = await tx.refillCycle.groupBy({ by: ['status', 'stageId'], where, _count: { _all: true } });
  const counts: Record<string, number> = Object.fromEntries(stages.map((stage) => [stage.id, 0]));
  for (const { status, stageId, _count } of groups) {
    const column = status === 'delivered' || status === 'not_picked_up' ? 'closed' : status;
    const chosen = stages.find((stage) => stage.id === stageId && stage.systemStatus === column)
      ?? defaultStageOf(stages.filter((stage) => stage.systemStatus === column));
    if (chosen) counts[chosen.id] = (counts[chosen.id] ?? 0) + _count._all;
  }
  return counts;
}

export async function tableData(tenant: Tenant, query: z.infer<typeof cycleListQuery>) {
  return withTenant(tenant.organizationId, async (tx) => {
    const settings = await settingsFor(tx, tenant.organizationId);
    const today = todayOnly();
    const context = derivedContext(settings, today);
    const custom = await customFilter(tx, 'treatment', query.cp_key, query.cp_value);
    const stage = query.stage_id?.length
      ? [{ OR: await Promise.all(query.stage_id.map((id) => stageWhere(tx, id))) }]
      : [];
    const baseWithoutStage = { AND: [await baseWhere(tx, tenant, query, context), ...tableExtraWhere(query), ...(custom ? [{ treatment: { is: { customValues: custom as Prisma.JsonFilter<'Treatment'> } } }] : [])] };
    const base = { AND: [baseWithoutStage, ...stage] };
    /**
     * Without an explicit status the table mirrors the board exactly: the four
     * open columns plus the pickup outcomes closed today.
     */
    const boardWindow: Prisma.RefillCycleWhereInput = {
      OR: [
        { status: { in: ['to_notify', 'notified', 'confirmed', 'prepared'] } },
        {
          status: { in: ['delivered', 'not_picked_up'] },
          closedAt: closedWindow(query, today),
        },
      ],
    };
    const where: Prisma.RefillCycleWhereInput = query.status
      ? { AND: [base, { status: { in: query.status } }] }
      : { AND: [base, boardWindow] };
    const stageCounts = await countByStage(tx, { AND: [baseWithoutStage, boardWindow] });
    const paged = await paginate(query, (args) => tx.refillCycle.findMany({
      where,
      include: cardInclude,
      orderBy: tableOrder(query.sort),
      take: args.take,
      skip: args.skip,
    }), () => tx.refillCycle.count({ where }));
    const cards = await presentCycleCards(tx, paged.data, settings, today);
    const cycleIds = paged.data.map((cycle) => cycle.id);
    const treatmentIds = [...new Set(paged.data.map((cycle) => cycle.treatmentId))];
    const [deliveries, externals, doseTreatments, doseSchedules, taskCounts] = cycleIds.length
      ? await Promise.all([
        tx.delivery.findMany({ where: { cycleId: { in: cycleIds } }, select: { cycleId: true, notes: true, quantity: true } }),
        tx.activity.findMany({ where: { cycleId: { in: cycleIds }, type: 'external_purchase_recorded' }, select: { cycleId: true } }),
        tx.treatment.findMany({
          where: { id: { in: treatmentIds } },
          select: { id: true, doseUnit: true, dosePerIntake: true, intakesPerDay: true, coverageEndOn: true, deliveredQuantity: true, medication: { select: { doseUnit: true } } },
        }),
        tx.doseSchedule.findMany({
          where: { treatmentId: { in: treatmentIds }, effectiveTo: null },
          orderBy: { effectiveFrom: 'asc' },
          select: { treatmentId: true, dosePerIntake: true, frequencyType: true, intervalHours: true, anchorAt: true, weekdays: true, monthdays: true, times: true },
        }),
        tx.task.groupBy({
          by: ['cycleId'],
          where: { cycleId: { in: cycleIds }, isAlert: false, status: { in: ['open', 'in_progress', 'paused', 'rescheduled'] } },
          _count: { _all: true },
        }),
      ])
      : [[], [], [], [], []];
    const taskCountByCycle = new Map(taskCounts.map((row) => [row.cycleId, row._count._all]));
    const treatmentDose = new Map(doseTreatments.map((row) => [row.id, row]));
    // Orden ascendente: el último horario abierto de cada tratamiento es el vigente.
    const activeSchedule = new Map(doseSchedules.map((row) => [row.treatmentId, row]));
    const externalIds = new Set(externals.map((row) => row.cycleId));
    const previousIds = new Set(
      deliveries.filter((row) => row.notes?.startsWith('Cantidad restante')).map((row) => row.cycleId),
    );
    const deliveredIds = new Set(deliveries.map((row) => row.cycleId));
    const deliveredQuantity = new Map(deliveries.map((row) => [row.cycleId, row.quantity]));
    // El tipo de compra no se guarda aparte: se deduce de cómo se cerró la reposición.
    const data = cards.map((card) => {
      const treatment = treatmentDose.get(card.treatment_id);
      const schedule = activeSchedule.get(card.treatment_id);
      return {
      ...card,
      task_count: taskCountByCycle.get(card.cycle_id) ?? 0,
      coverage_end_on: treatment?.coverageEndOn?.toISOString().slice(0, 10) ?? null,
      purchased_quantity: (deliveredQuantity.get(card.cycle_id) ?? treatment?.deliveredQuantity)?.toString() ?? null,
      dose: treatment
        ? {
          per_intake: (schedule?.dosePerIntake ?? treatment.dosePerIntake).toString(),
          unit: treatment.doseUnit || treatment.medication.doseUnit || '',
          intakes_per_day: treatment.intakesPerDay.toString(),
          schedule: schedule
            ? {
              frequencyType: schedule.frequencyType,
              intervalHours: schedule.intervalHours,
              anchorAt: schedule.anchorAt?.toISOString() ?? null,
              weekdays: schedule.weekdays,
              monthdays: schedule.monthdays,
              times: schedule.times,
            }
            : null,
        }
        : null,
      purchase_type: externalIds.has(card.cycle_id)
        ? 'external'
        : previousIds.has(card.cycle_id)
          ? 'previous'
          : deliveredIds.has(card.cycle_id)
            ? 'current'
            : null,
      };
    });
    return {
      status: query.status?.join(',') ?? null,
      stage_counts: stageCounts,
      data,
      total: paged.total,
      page: paged.page,
      rows: paged.rows,
    };
  });
}
