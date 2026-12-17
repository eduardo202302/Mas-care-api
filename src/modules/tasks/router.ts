import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { puede } from '../../domain/permissions.js';
import { ApiError } from '../../infra/errors.js';
import { optionalBranchScope } from '../../infra/branch-scope.js';
import {
  canAccessBranch,
  findAccessiblePatient,
} from '../../infra/patient-access.js';
import { paginate } from '../../infra/pagination.js';
import { withTenant } from '../../infra/prisma.js';
import { resolveTenant } from '../../infra/tenant.js';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../infra/validate.js';
import { record } from '../audit/record.js';
import {
  activeTaskStatuses,
  parseTaskFilter,
  taskCommentCreate,
  taskCreate,
  taskCustomTypeCreate,
  taskListQuery,
  taskParams,
  taskPatch,
} from '../../schemas/task.js';

export const tasksRouter = Router();
tasksRouter.use(resolveTenant);

type Tx = Prisma.TransactionClient;
const requirePermission = (
  role: Parameters<typeof puede>[0],
  action: Parameters<typeof puede>[1],
) => {
  if (!puede(role, action))
    throw new ApiError(403, 'FORBIDDEN', 'Permission denied');
};
const nonEmpty = <T extends object>(value: T) =>
  Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  );

const include = {
  patient: {
    select: { id: true, numericId: true, fullName: true, phone: true },
  },
  treatment: {
    select: {
      id: true,
      numericId: true,
      patientId: true,
      branchId: true,
      coverageEndOn: true,
      medication: {
        select: {
          brandName: true,
          genericName: true,
          activeIngredient: true,
        },
      },
    },
  },
  cycle: { select: { id: true, numericId: true } },
  assignee: { select: { id: true, name: true, email: true } },
  completer: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true } },
  branch: { select: { id: true, name: true, labelColor: true } },
  customType: { select: { id: true, name: true } },
} as const;

const eventInclude = { author: { select: { id: true, name: true } } } as const;

async function logEvent(
  tx: Tx,
  tenant: NonNullable<Express.Request['tenant']>,
  taskId: string,
  type: Prisma.TaskEventUncheckedCreateInput['type'],
  metadata: Prisma.InputJsonObject = {},
  body?: string,
) {
  await tx.taskEvent.create({
    data: {
      organizationId: tenant.organizationId,
      taskId,
      type,
      body: body ?? null,
      metadata,
      authorId: tenant.userId,
    } as Prisma.TaskEventUncheckedCreateInput,
  });
}

function dayStart(date = new Date()) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

/** Sin «alerts:view-all» las alertas solo las ve quien las creó o a quien están asignadas; las tareas no cambian. */
function alertVisibility(
  tenant: NonNullable<Express.Request['tenant']>,
): Prisma.TaskWhereInput {
  if (puede(tenant.permissions, 'alerts:view-all')) return {};
  return {
    OR: [
      { isAlert: false },
      { createdByUserId: tenant.userId },
      { assignedTo: tenant.userId },
    ],
  };
}

async function findTask(
  tx: Tx,
  tenant: NonNullable<Express.Request['tenant']>,
  id: string,
) {
  const scope = await optionalBranchScope(tx, tenant);
  return tx.task.findFirst({
    where: { AND: [{ id }, scope, alertVisibility(tenant)] },
    include,
  });
}

async function assertAssignee(
  tx: Tx,
  organizationId: string,
  userId?: string | null,
) {
  if (!userId) return;
  const member = await tx.member.findFirst({
    where: { organizationId, userId },
    select: { id: true },
  });
  if (!member)
    throw new ApiError(
      400,
      'INVALID_ASSIGNEE',
      'Assigned user must belong to this organization',
    );
}

async function assertCustomType(tx: Tx, id?: string | null) {
  if (!id) return;
  if (
    !(await tx.taskCustomType.findFirst({
      where: { id },
      select: { id: true },
    }))
  ) {
    throw new ApiError(404, 'NOT_FOUND', 'Task type not found');
  }
}

async function resolveLinks(
  tx: Tx,
  tenant: NonNullable<Express.Request['tenant']>,
  input: {
    branch_id?: string | null | undefined;
    patient_id?: string | null | undefined;
    treatment_id?: string | null | undefined;
    cycle_id?: string | null | undefined;
  },
  current?: {
    branchId: string | null;
    patientId: string | null;
    treatmentId: string | null;
    cycleId: string | null;
  },
) {
  let branchId =
    input.branch_id === undefined
      ? (current?.branchId ?? null)
      : input.branch_id;
  let patientId =
    input.patient_id === undefined
      ? (current?.patientId ?? null)
      : input.patient_id;
  let treatmentId =
    input.treatment_id === undefined
      ? (current?.treatmentId ?? null)
      : input.treatment_id;
  const cycleId =
    input.cycle_id === undefined ? (current?.cycleId ?? null) : input.cycle_id;

  if (branchId && !(await canAccessBranch(tx, tenant, branchId))) {
    throw new ApiError(404, 'NOT_FOUND', 'Branch not found');
  }
  if (treatmentId) {
    const treatment = await tx.treatment.findFirst({
      where: { id: treatmentId },
      select: { id: true, patientId: true, branchId: true },
    });
    if (!treatment) throw new ApiError(404, 'NOT_FOUND', 'Treatment not found');
    if (!(await canAccessBranch(tx, tenant, treatment.branchId)))
      throw new ApiError(404, 'NOT_FOUND', 'Treatment not found');
    if (input.patient_id === undefined) patientId = treatment.patientId;
    if (input.branch_id === undefined) branchId = treatment.branchId;
  }
  if (cycleId) {
    const cycle = await tx.refillCycle.findFirst({
      where: { id: cycleId },
      select: {
        id: true,
        treatmentId: true,
        branchId: true,
        treatment: { select: { patientId: true } },
      },
    });
    if (!cycle) throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (!(await canAccessBranch(tx, tenant, cycle.branchId)))
      throw new ApiError(404, 'NOT_FOUND', 'Refill cycle not found');
    if (input.treatment_id === undefined) treatmentId = cycle.treatmentId;
    if (input.patient_id === undefined) patientId = cycle.treatment.patientId;
    if (input.branch_id === undefined) branchId = cycle.branchId;
  }
  if (patientId && !(await findAccessiblePatient(tx, tenant, patientId))) {
    throw new ApiError(404, 'NOT_FOUND', 'Patient not found');
  }
  return { branchId, patientId, treatmentId, cycleId };
}

tasksRouter.get('/', validateQuery(taskListQuery), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:read');
  const query = res.locals.validatedQuery as z.infer<typeof taskListQuery>;
  const filter = parseTaskFilter(query.filter);
  if (!filter) throw new ApiError(400, 'INVALID_FILTER', 'Unknown task filter');
  const result = await withTenant(tenant.organizationId, async (tx) => {
    const start = dayStart();
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    const scope = await optionalBranchScope(tx, tenant);
    const filterWhere: Prisma.TaskWhereInput =
      filter === 'all'
        ? {}
        : filter === 'today'
          ? { dueAt: { gte: start, lt: end } }
          : filter === 'overdue'
            ? { dueAt: { lt: start } }
            : { dueAt: { gte: end } };
    const where: Prisma.TaskWhereInput = {
      AND: [
        scope,
        filterWhere,
        query.status
          ? { status: { in: query.status } }
          : filter === 'all'
            ? {}
            : { status: { in: [...activeTaskStatuses] } },
        query.branch_id ? { branchId: query.branch_id } : {},
        query.patient_id ? { patientId: query.patient_id } : {},
        query.treatment_id ? { treatmentId: query.treatment_id } : {},
        query.cycle_id ? { cycleId: query.cycle_id } : {},
        query.assigned_to ? { assignedTo: query.assigned_to } : {},
        { isAlert: query.is_alert === 'true' },
        query.overdue === 'true'
          ? { dueAt: { lt: new Date() } }
          : query.overdue === 'false'
            ? { OR: [{ dueAt: null }, { dueAt: { gte: new Date() } }] }
            : {},
        alertVisibility(tenant),
      ],
    };
    return paginate(
      query,
      (args) =>
        tx.task.findMany({
          where,
          include,
          orderBy: [
            { dueAt: { sort: 'asc', nulls: 'last' } },
            { createdAt: 'desc' },
            { id: 'desc' },
          ],
          take: args.take,
          skip: args.skip,
          ...(args.cursor
            ? {
                cursor: {
                  organizationId_id: {
                    organizationId: tenant.organizationId,
                    id: args.cursor,
                  },
                },
              }
            : {}),
        }),
      () => tx.task.count({ where }),
    );
  });
  res.json(result);
});

tasksRouter.get('/custom-types', async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:read');
  const data = await withTenant(tenant.organizationId, (tx) =>
    tx.taskCustomType.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  );
  res.json({ data });
});

tasksRouter.post(
  '/custom-types',
  validateBody(taskCustomTypeCreate),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const input = req.body as z.infer<typeof taskCustomTypeCreate>;
    const { type, created } = await withTenant(
      tenant.organizationId,
      async (tx) => {
        const existing = await tx.taskCustomType.findFirst({
          where: { name: { equals: input.name, mode: 'insensitive' } },
          select: { id: true, name: true },
        });
        if (existing) return { type: existing, created: false };
        const row = await tx.taskCustomType.create({
          data: { organizationId: tenant.organizationId, name: input.name },
          select: { id: true, name: true },
        });
        await record(tx, {
          organizationId: tenant.organizationId,
          actorId: tenant.userId,
          action: 'task_type.create',
          subjectId: row.id,
        });
        return { type: row, created: true };
      },
    );
    res.status(created ? 201 : 200).json(type);
  },
);

tasksRouter.patch(
  '/custom-types/:id',
  validateParams(taskParams),
  validateBody(taskCustomTypeCreate),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
    const input = req.body as z.infer<typeof taskCustomTypeCreate>;
    const type = await withTenant(tenant.organizationId, async (tx) => {
      await assertCustomType(tx, id);
      const duplicate = await tx.taskCustomType.findFirst({
        where: {
          id: { not: id },
          name: { equals: input.name, mode: 'insensitive' },
        },
        select: { id: true },
      });
      if (duplicate)
        throw new ApiError(409, 'CONFLICT', 'Ya existe un tipo con ese nombre');
      const row = await tx.taskCustomType.update({
        where: {
          organizationId_id: { organizationId: tenant.organizationId, id },
        },
        data: { name: input.name },
        select: { id: true, name: true },
      });
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'task_type.update',
        subjectId: id,
      });
      return row;
    });
    res.json(type);
  },
);

tasksRouter.delete(
  '/custom-types/:id',
  validateParams(taskParams),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
    await withTenant(tenant.organizationId, async (tx) => {
      await assertCustomType(tx, id);
      await tx.taskCustomType.delete({
        where: {
          organizationId_id: { organizationId: tenant.organizationId, id },
        },
      });
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'task_type.delete',
        subjectId: id,
      });
    });
    res.status(204).end();
  },
);

tasksRouter.post('/', validateBody(taskCreate), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:write');
  const input = req.body as z.infer<typeof taskCreate>;
  const task = await withTenant(tenant.organizationId, async (tx) => {
    await assertAssignee(tx, tenant.organizationId, input.assigned_to);
    const customTypeId =
      input.type === 'other' ? (input.custom_type_id ?? null) : null;
    await assertCustomType(tx, customTypeId);
    const links = await resolveLinks(tx, tenant, input);
    // Un paciente solo puede tener una alerta activa a la vez.
    if (input.is_alert && links.patientId) {
      const active = await tx.task.findFirst({
        where: { patientId: links.patientId, isAlert: true, status: { in: [...activeTaskStatuses] } },
        select: { id: true },
      });
      if (active)
        throw new ApiError(
          409,
          'ALERT_ALREADY_ACTIVE',
          'Este paciente ya tiene una alerta activa. Completa o cancela la existente para crear otra.',
        );
    }
    const created = await tx.task.create({
      data: {
        organizationId: tenant.organizationId,
        type: input.type,
        customTypeId,
        title: input.title,
        description: input.description ?? null,
        dueAt: input.due_at ?? null,
        priority: input.priority ?? 'medium',
        reminderMinutesBefore: input.reminder_minutes_before ?? null,
        assignedTo: input.assigned_to ?? null,
        branchId: links.branchId,
        patientId: links.patientId,
        treatmentId: links.treatmentId,
        cycleId: links.cycleId,
        autoGenerated: input.auto_generated ?? false,
        isAlert: input.is_alert ?? false,
        createdByUserId: tenant.userId,
      } as Prisma.TaskUncheckedCreateInput,
      include,
    });
    if (created.isAlert && created.patientId) {
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: created.patientId,
          treatmentId: created.treatmentId,
          cycleId: created.cycleId,
          type: 'task',
          body: created.title,
          metadata: { task_id: created.id, status: 'scheduled', is_alert: true, due_at: created.dueAt?.toISOString() ?? null },
          authorId: tenant.userId,
        },
      });
    }
    await record(tx, {
      organizationId: tenant.organizationId,
      actorId: tenant.userId,
      action: 'task.create',
      subjectId: created.id,
    });
    return created;
  });
  res.status(201).json(task);
});

tasksRouter.get('/:id', validateParams(taskParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:read');
  const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
  const task = await withTenant(tenant.organizationId, async (tx) => {
    const found = await findTask(tx, tenant, id);
    if (!found) throw new ApiError(404, 'NOT_FOUND', 'Task not found');
    return found;
  });
  res.json(task);
});

tasksRouter.get('/:id/events', validateParams(taskParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:read');
  const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
  const data = await withTenant(tenant.organizationId, async (tx) => {
    if (!(await findTask(tx, tenant, id)))
      throw new ApiError(404, 'NOT_FOUND', 'Task not found');
    return tx.taskEvent.findMany({
      where: { taskId: id },
      include: eventInclude,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 200,
    });
  });
  res.json({ data });
});

tasksRouter.post(
  '/:id/comments',
  validateParams(taskParams),
  validateBody(taskCommentCreate),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
    const input = req.body as z.infer<typeof taskCommentCreate>;
    const event = await withTenant(tenant.organizationId, async (tx) => {
      if (!(await findTask(tx, tenant, id)))
        throw new ApiError(404, 'NOT_FOUND', 'Task not found');
      const created = await tx.taskEvent.create({
        data: {
          organizationId: tenant.organizationId,
          taskId: id,
          type: 'comment',
          body: input.body,
          authorId: tenant.userId,
        } as Prisma.TaskEventUncheckedCreateInput,
        include: eventInclude,
      });
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'task.comment',
        subjectId: id,
      });
      return created;
    });
    res.status(201).json(event);
  },
);

tasksRouter.patch(
  '/:id',
  validateParams(taskParams),
  validateBody(taskPatch),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
    const input = req.body as z.infer<typeof taskPatch>;
    const task = await withTenant(tenant.organizationId, async (tx) => {
      const current = await findTask(tx, tenant, id);
      if (!current) throw new ApiError(404, 'NOT_FOUND', 'Task not found');
      await assertAssignee(tx, tenant.organizationId, input.assigned_to);
      const effectiveType = input.type ?? current.type;
      const customTypeId =
        effectiveType !== 'other'
          ? null
          : input.custom_type_id === undefined
            ? undefined
            : input.custom_type_id;
      await assertCustomType(tx, customTypeId);
      const links = await resolveLinks(tx, tenant, input, {
        branchId: current.branchId,
        patientId: current.patientId,
        treatmentId: current.treatmentId,
        cycleId: current.cycleId,
      });
      const completed = input.status === 'done' && current.status !== 'done';
      if (completed && !links.patientId)
        throw new ApiError(
          409,
          'TASK_WITHOUT_PATIENT',
          'A task must be linked to a patient to complete it',
        );
      const reopened =
        input.status !== undefined &&
        input.status !== 'done' &&
        current.status === 'done';
      const updated = await tx.task.update({
        where: {
          organizationId_id: { organizationId: tenant.organizationId, id },
        },
        data: {
          ...nonEmpty({
            type: input.type,
            customTypeId,
            title: input.title,
            description: input.description,
            dueAt: input.due_at,
            priority: input.priority,
            reminderMinutesBefore: input.reminder_minutes_before,
            assignedTo: input.assigned_to,
            branchId:
              input.branch_id === undefined ? undefined : links.branchId,
            patientId:
              input.patient_id === undefined ? undefined : links.patientId,
            treatmentId:
              input.treatment_id === undefined ? undefined : links.treatmentId,
            cycleId: input.cycle_id === undefined ? undefined : links.cycleId,
            autoGenerated: input.auto_generated,
            status: input.status,
          }),
          ...(completed
            ? { completedAt: new Date(), completedBy: tenant.userId }
            : {}),
          ...(reopened ? { completedAt: null, completedBy: null } : {}),
        } as Prisma.TaskUncheckedUpdateInput,
        include,
      });
      if (completed) {
        await tx.activity.create({
          data: {
            organizationId: tenant.organizationId,
            patientId: updated.patientId!,
            treatmentId: updated.treatmentId,
            cycleId: updated.cycleId,
            type: 'task',
            body: updated.title,
            metadata: { task_id: updated.id, status: 'done' },
            authorId: tenant.userId,
          },
        });
      }
      if (input.status !== undefined && input.status !== current.status) {
        await logEvent(tx, tenant, id, 'status_changed', {
          from: current.status,
          to: input.status,
        });
      }
      if (input.due_at && current.dueAt?.getTime() !== input.due_at.getTime()) {
        await logEvent(tx, tenant, id, 'rescheduled', {
          from: current.dueAt?.toISOString() ?? null,
          to: input.due_at.toISOString(),
        });
      }
      if (
        input.assigned_to !== undefined &&
        input.assigned_to !== current.assignedTo
      ) {
        await logEvent(tx, tenant, id, 'assigned', {
          from: current.assignee?.name ?? null,
          to: updated.assignee?.name ?? null,
        });
      }
      const changedFields = [
        ((input.type !== undefined && input.type !== current.type) ||
          (customTypeId !== undefined &&
            customTypeId !== current.customTypeId)) &&
          'type',
        input.title !== undefined && input.title !== current.title && 'title',
        input.description !== undefined &&
          (input.description ?? null) !== current.description &&
          'description',
        input.priority !== undefined &&
          input.priority !== current.priority &&
          'priority',
        input.reminder_minutes_before !== undefined &&
          (input.reminder_minutes_before ?? null) !==
            current.reminderMinutesBefore &&
          'reminder_minutes_before',
        input.patient_id !== undefined &&
          links.patientId !== current.patientId &&
          'patient',
      ].filter((field): field is string => typeof field === 'string');
      if (changedFields.length > 0)
        await logEvent(tx, tenant, id, 'updated', { fields: changedFields });
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'task.update',
        subjectId: id,
      });
      return updated;
    });
    res.json(task);
  },
);

tasksRouter.post(
  '/:id/complete',
  validateParams(taskParams),
  async (req, res) => {
    const tenant = req.tenant!;
    requirePermission(tenant.permissions, 'tasks:write');
    const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
    const task = await withTenant(tenant.organizationId, async (tx) => {
      const current = await findTask(tx, tenant, id);
      if (!current) throw new ApiError(404, 'NOT_FOUND', 'Task not found');
      if (current.status === 'done') return current;
      if (!current.patientId)
        throw new ApiError(
          409,
          'TASK_WITHOUT_PATIENT',
          'A task must be linked to a patient to complete it',
        );
      const updated = await tx.task.update({
        where: {
          organizationId_id: { organizationId: tenant.organizationId, id },
        },
        data: {
          status: 'done',
          completedAt: new Date(),
          completedBy: tenant.userId,
        },
        include,
      });
      await tx.activity.create({
        data: {
          organizationId: tenant.organizationId,
          patientId: updated.patientId!,
          treatmentId: updated.treatmentId,
          cycleId: updated.cycleId,
          type: 'task',
          body: updated.title,
          metadata: { task_id: updated.id, status: 'done' },
          authorId: tenant.userId,
        },
      });
      await logEvent(tx, tenant, id, 'status_changed', {
        from: current.status,
        to: 'done',
      });
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'task.complete',
        subjectId: id,
      });
      return updated;
    });
    res.json(task);
  },
);

tasksRouter.delete('/:id', validateParams(taskParams), async (req, res) => {
  const tenant = req.tenant!;
  requirePermission(tenant.permissions, 'tasks:write');
  const { id } = res.locals.validatedParams as z.infer<typeof taskParams>;
  await withTenant(tenant.organizationId, async (tx) => {
    const current = await findTask(tx, tenant, id);
    if (!current) throw new ApiError(404, 'NOT_FOUND', 'Task not found');
    await tx.task.update({
      where: {
        organizationId_id: { organizationId: tenant.organizationId, id },
      },
      data: { status: 'cancelled', completedAt: null, completedBy: null },
    });
    if (current.status !== 'cancelled')
      await logEvent(tx, tenant, id, 'status_changed', {
        from: current.status,
        to: 'cancelled',
      });
    await record(tx, {
      organizationId: tenant.organizationId,
      actorId: tenant.userId,
      action: 'task.cancel',
      subjectId: id,
    });
  });
  res.status(204).end();
});
