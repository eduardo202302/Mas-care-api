import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { puede } from '../../domain/permissions.js';
import { ApiError } from '../../infra/errors.js';
import { paginate } from '../../infra/pagination.js';
import { auth } from '../../infra/auth.js';
import { prisma, withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds, idMatchWhere } from '../../lib/search.js';
import { resolveTenant } from '../../infra/tenant.js';
import { record } from '../audit/record.js';
import { userCreate, userListQuery, userParams, userPatch } from '../../schemas/user.js';
import { createPin, decryptPin } from '../../infra/pin-crypto.js';
import { invalidateTenantAccess } from '../../infra/tenant.js';
import { assertCanAssignRole, countMasterHolders, isMasterRole, resolveAssignableRole, roleAllBranches, rolePermissions } from '../roles/system-roles.js';

export const usersRouter = Router();
usersRouter.use(resolveTenant);

usersRouter.post('/', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'users:write')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const input = userCreate.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ApiError(409, 'EMAIL_IN_USE', 'Ya existe una cuenta con este correo.', {
        email: 'Ya existe una cuenta con este correo.',
      });
    }

    const usernameTaken = await prisma.user.findUnique({ where: { username: input.username }, select: { id: true } });
    if (usernameTaken) {
      throw new ApiError(409, 'USERNAME_IN_USE', 'Ya existe un usuario con ese nombre.', {
        username: 'Ya existe un usuario con ese nombre.',
      });
    }

    const signup = await auth.api.signUpEmail({
      body: { name: input.name, email: input.email, password: input.password },
    }).catch(() => {
      throw new ApiError(400, 'USER_CREATE_FAILED', 'No pudimos crear la cuenta con estos datos.');
    });
    const user = signup.user;
    const recoveryPin = createPin(input.pin);
    const pinUpdatedAt = new Date();

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        username: input.username,
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        emailVerified: true,
        passwordPinEncrypted: recoveryPin.encrypted,
        passwordPinUpdatedAt: pinUpdatedAt,
      },
      select: { numericId: true },
    });
    await prisma.session.deleteMany({ where: { userId: user.id } });

    const created = await withTenant(tenant.organizationId, async (tx) => {
      const assigned = await resolveAssignableRole(tx, input.roleId);
      assertCanAssignRole(tenant, assigned);
      const branchIds = [...new Set(input.branchIds)];
      const branches = branchIds.length
        ? await tx.branch.findMany({
            where: { id: { in: branchIds }, archivedAt: null },
            select: { id: true, name: true },
          })
        : [];
      if (branches.length !== branchIds.length) {
        throw new ApiError(400, 'INVALID_BRANCH', 'Alguna sucursal no pertenece a la organización.', {
          branchIds: 'Selecciona sucursales activas de esta organización.',
        });
      }
      if (!roleAllBranches(assigned) && branches.length === 0) {
        throw new ApiError(400, 'BRANCH_REQUIRED', 'Asigna al menos una sucursal.', {
          branchIds: 'Asigna al menos una sucursal.',
        });
      }

      const member = await tx.member.create({
        data: {
          id: crypto.randomUUID(),
          organizationId: tenant.organizationId,
          userId: user.id,
          roleId: assigned.id,
          createdAt: new Date(),
        },
      });
      if (branches.length) {
        await tx.branchMember.createMany({
          data: branches.map((branch) => ({
            organizationId: tenant.organizationId,
            branchId: branch.id,
            userId: user.id,
          })),
        });
      }
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'user.create',
        subjectId: user.id,
      });
      return { member, branches, role: assigned };
    }).catch(async (error) => {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
      throw error;
    });

    res.status(201).json({
      id: user.id,
      numericId: updatedUser.numericId,
      name: user.name,
      email: user.email,
      username: input.username,
      phone: input.phone ?? null,
      createdAt: user.createdAt,
      roleId: created.member.roleId,
      roleName: created.role.name,
      roleActive: created.role.isActive,
      memberSince: created.member.createdAt,
      branches: created.branches,
      pin: recoveryPin.pin,
      pinUpdatedAt,
    });
  } catch (error) { next(error); }
});

usersRouter.get('/', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'patients:read')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const query = userListQuery.parse(req.query);
    const users = await withTenant(tenant.organizationId, async (tx) => {
      const userIds = query.q ? await accentInsensitiveIds(tx, 'user', ['name', 'email', 'username'], query.q) : [];
      const where: Prisma.MemberWhereInput = {
        organizationId: tenant.organizationId,
        ...(query.status === 'all' ? {} : { isActive: query.status === 'active' }),
        ...(query.q ? { user: { is: await idMatchWhere(tx, 'user', userIds, query.q) } } : {}),
      };
      const result = await paginate(query, (args) => tx.member.findMany({
        where,
        select: {
          id: true,
          roleId: true,
          roleRef: { select: { key: true, name: true, isActive: true, allBranches: true } },
          isActive: true,
          createdAt: true,
          user: {
            select: {
              id: true, numericId: true, name: true, username: true, email: true, phone: true, createdAt: true,
              branchMemberships: {
                where: { organizationId: tenant.organizationId },
                select: { branch: { select: { id: true, name: true } } },
              },
            },
          },
        },
        orderBy: [{ user: { name: 'asc' } }, { user: { id: 'asc' } }],
        take: args.take,
        skip: args.skip,
        ...(args.cursor ? { cursor: { id: args.cursor } } : {}),
      }), () => tx.member.count({ where }));
      const rows = result.data.map(({ user, roleId, roleRef, isActive, createdAt }) => ({
        id: user.id,
        numericId: user.numericId,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        roleId,
        roleName: roleRef?.name ?? null,
        roleActive: roleRef?.isActive ?? null,
        allBranches: roleRef ? roleRef.key === 'master' || roleRef.allBranches : false,
        isActive,
        memberSince: createdAt,
        branches: user.branchMemberships.map(({ branch }) => branch),
      }));
      return { ...result, data: rows };
    });
    res.json(users);
  } catch (error) { next(error); }
});

usersRouter.get('/:id', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'patients:read')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const { id } = userParams.parse(req.params);
    const user = await withTenant(tenant.organizationId, async (tx) => {
      const member = await tx.member.findFirst({
        where: { organizationId: tenant.organizationId, userId: id },
        select: {
          roleId: true,
          roleRef: { select: { name: true, isActive: true } },
          isActive: true,
          createdAt: true,
          user: {
            select: {
              id: true, numericId: true, name: true, username: true, email: true, phone: true, createdAt: true,
              passwordPinEncrypted: true, passwordPinUpdatedAt: true,
              branchMemberships: {
                where: { organizationId: tenant.organizationId },
                select: { branch: { select: { id: true, name: true } } },
              },
            },
          },
        },
      });
      if (!member) return null;
      const canViewPin =
        puede(tenant.permissions, 'users:write') || tenant.userId === member.user.id;
      const pin = canViewPin && member.user.passwordPinEncrypted
        ? decryptPin(member.user.passwordPinEncrypted)
        : null;
      return {
        id: member.user.id,
        numericId: member.user.numericId,
        name: member.user.name,
        email: member.user.email,
        username: member.user.username,
        phone: member.user.phone,
        createdAt: member.user.createdAt,
        roleId: member.roleId,
        roleName: member.roleRef?.name ?? null,
        roleActive: member.roleRef?.isActive ?? null,
        isActive: member.isActive,
        memberSince: member.createdAt,
        branches: member.user.branchMemberships.map(({ branch }) => branch),
        ...(canViewPin
          ? {
              pin,
              pinUpdatedAt: member.user.passwordPinUpdatedAt,
            }
          : {}),
      };
    });
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found in this organization');
    res.json(user);
  } catch (error) { next(error); }
});

usersRouter.patch('/:id', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'users:write')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const { id } = userParams.parse(req.params);
    const input = userPatch.parse(req.body);
    if (Object.keys(input).length === 0) {
      throw new ApiError(400, 'EMPTY_UPDATE', 'Envía al menos un campo para actualizar.');
    }

    const member = await prisma.member.findFirst({
      where: { organizationId: tenant.organizationId, userId: id },
      select: { id: true, roleId: true },
    });
    if (!member) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found in this organization');
    if (input.email !== undefined) {
      const taken = await prisma.user.findFirst({
        where: { email: input.email, NOT: { id } },
        select: { id: true },
      });
      if (taken) {
        throw new ApiError(409, 'EMAIL_IN_USE', 'Ya existe una cuenta con este correo.', {
          email: 'Ya existe una cuenta con este correo.',
        });
      }
    }

    if (input.username !== undefined) {
      const usernameTaken = await prisma.user.findFirst({
        where: { username: input.username, NOT: { id } },
        select: { id: true },
      });
      if (usernameTaken) {
        throw new ApiError(409, 'USERNAME_IN_USE', 'Ya existe un usuario con ese nombre.', {
          username: 'Ya existe un usuario con ese nombre.',
        });
      }
    }

    await withTenant(tenant.organizationId, async (tx) => {
      if (input.isActive === false) {
        if (id === tenant.userId) {
          throw new ApiError(400, 'CANNOT_DEACTIVATE_SELF', 'No puedes desactivar tu propio usuario.');
        }
        const current = member.roleId ? await tx.role.findFirst({ where: { id: member.roleId } }) : null;
        if (current && isMasterRole(current)) {
          const activeMasters = await tx.member.count({ where: { organizationId: tenant.organizationId, isActive: true, roleRef: { key: 'master' } } });
          if (activeMasters <= 1) {
            throw new ApiError(400, 'LAST_MASTER', 'La organización debe conservar al menos un usuario Master activo.');
          }
        }
      }
      const assigned = input.roleId ? await resolveAssignableRole(tx, input.roleId) : null;
      if (assigned) assertCanAssignRole(tenant, assigned);
      // The organization must always keep at least one Master.
      if (assigned && !isMasterRole(assigned) && member.roleId && member.roleId !== assigned.id) {
        const current = await tx.role.findFirst({ where: { id: member.roleId } });
        if (current && isMasterRole(current) && await countMasterHolders(tx, tenant.organizationId) <= 1) {
          throw new ApiError(400, 'LAST_MASTER', 'La organización debe conservar al menos un usuario con el rol Master.', {
            roleId: 'Es el único usuario Master: asigna ese rol a otra persona primero.',
          });
        }
      }
      const effectiveRole = assigned ?? (member.roleId ? await tx.role.findFirst({ where: { id: member.roleId } }) : null);
      const hasAllBranches = effectiveRole ? roleAllBranches(effectiveRole) : false;
      if (input.branchIds !== undefined) {
        const branchIds = [...new Set(input.branchIds)];
        const branches = branchIds.length
          ? await tx.branch.findMany({
              where: { id: { in: branchIds }, archivedAt: null },
              select: { id: true },
            })
          : [];
        if (branches.length !== branchIds.length) {
          throw new ApiError(400, 'INVALID_BRANCH', 'Alguna sucursal no pertenece a la organización.', {
            branchIds: 'Selecciona sucursales activas de esta organización.',
          });
        }
        if (!hasAllBranches && branches.length === 0) {
          throw new ApiError(400, 'BRANCH_REQUIRED', 'Asigna al menos una sucursal.', {
            branchIds: 'Asigna al menos una sucursal.',
          });
        }
        await tx.branchMember.deleteMany({ where: { organizationId: tenant.organizationId, userId: id } });
        if (branches.length) {
          await tx.branchMember.createMany({
            data: branches.map((branch) => ({
              organizationId: tenant.organizationId,
              branchId: branch.id,
              userId: id,
            })),
          });
        }
      }
      if (assigned || input.isActive !== undefined) {
        await tx.member.update({
          where: { id: member.id },
          data: {
            ...(assigned ? { roleId: assigned.id } : {}),
            ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
          },
        });
      }
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'user.update',
        subjectId: id,
      });
    });
    invalidateTenantAccess(tenant.organizationId, id);

    if (
      input.name !== undefined ||
      input.email !== undefined ||
      input.username !== undefined ||
      input.phone !== undefined
    ) {
      await prisma.user.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.email !== undefined ? { email: input.email } : {}),
          ...(input.username !== undefined ? { username: input.username } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
        },
      });
    }

    const updated = await withTenant(tenant.organizationId, (tx) =>
      tx.member.findFirstOrThrow({
        where: { organizationId: tenant.organizationId, userId: id },
        select: {
          roleId: true,
          roleRef: { select: { name: true, isActive: true } },
          isActive: true,
          createdAt: true,
          user: {
            select: {
              id: true, numericId: true, name: true, username: true, email: true, phone: true, createdAt: true,
              branchMemberships: {
                where: { organizationId: tenant.organizationId },
                select: { branch: { select: { id: true, name: true } } },
              },
            },
          },
        },
      }),
    );
    res.json({
      id: updated.user.id,
      numericId: updated.user.numericId,
      name: updated.user.name,
      email: updated.user.email,
      username: updated.user.username,
      phone: updated.user.phone,
      createdAt: updated.user.createdAt,
      roleId: updated.roleId,
      roleName: updated.roleRef?.name ?? null,
      roleActive: updated.roleRef?.isActive ?? null,
      isActive: updated.isActive,
      memberSince: updated.createdAt,
      branches: updated.user.branchMemberships.map(({ branch }) => branch),
    });
  } catch (error) { next(error); }
});

function isForeignKeyConflict(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && (error.code === 'P2003' || error.code === 'P2014');
}

// Records the user authored or signed. They are history, so they block a hard delete.
async function countAuthoredRecords(tx: Prisma.TransactionClient, userId: string) {
  const counts = await Promise.all([
    tx.patient.count({ where: { createdBy: userId } }),
    tx.patientConsent.count({ where: { recordedBy: userId } }),
    tx.patientCondition.count({ where: { recordedBy: userId } }),
    tx.medicationStockMark.count({ where: { reviewedBy: userId } }),
    tx.incident.count({ where: { createdBy: userId } }),
    tx.delivery.count({ where: { deliveredBy: userId } }),
    tx.doseSchedule.count({ where: { createdBy: userId } }),
    tx.externalPurchase.count({ where: { recordedBy: userId } }),
    tx.inventoryEntry.count({ where: { recordedBy: userId } }),
    tx.patientTransfer.count({ where: { createdByUserId: userId } }),
    tx.activity.count({ where: { authorId: userId } }),
    tx.importJob.count({ where: { createdBy: userId } }),
  ]);
  const labels: [string, string][] = [
    ['paciente', 'pacientes'], ['consentimiento', 'consentimientos'], ['condición', 'condiciones'],
    ['revisión de stock', 'revisiones de stock'], ['incidencia', 'incidencias'], ['entrega', 'entregas'],
    ['plan de dosis', 'planes de dosis'], ['compra externa', 'compras externas'],
    ['movimiento de inventario', 'movimientos de inventario'], ['traspaso', 'traspasos'],
    ['actividad', 'actividades'], ['importación', 'importaciones'],
  ];
  return counts.flatMap((count, index) => count ? [`${count} ${count === 1 ? labels[index]![0] : labels[index]![1]}`] : []);
}

// Hard delete. Sessions, accounts and branch links cascade in the schema; records the
// user authored (patients, deliveries, ...) are history and block. A user who also belongs
// to other organizations only loses this organization's membership.
usersRouter.delete('/:id/permanent', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'users:write')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const { id } = userParams.parse(req.params);
    if (id === tenant.userId) {
      throw new ApiError(409, 'CANNOT_DELETE_SELF', 'No puedes borrar tu propio usuario.');
    }
    const member = await prisma.member.findFirst({
      where: { organizationId: tenant.organizationId, userId: id },
      select: { id: true, roleId: true },
    });
    if (!member) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found in this organization');
    const otherMemberships = await prisma.member.count({
      where: { userId: id, organizationId: { not: tenant.organizationId } },
    });

    await withTenant(tenant.organizationId, async (tx) => {
      const role = member.roleId ? await tx.role.findFirst({ where: { id: member.roleId } }) : null;
      if (role) {
        if (isMasterRole(role) && await countMasterHolders(tx, tenant.organizationId) <= 1) {
          throw new ApiError(409, 'LAST_MASTER', 'No se puede borrar: es el único usuario con el rol Master de la organización.');
        }
        const missing = [...rolePermissions(role)].filter((action) => !tenant.permissions.has(action));
        if (missing.length || (roleAllBranches(role) && !tenant.allBranches)) {
          throw new ApiError(403, 'ROLE_NOT_ASSIGNABLE', 'No puedes borrar un usuario con más acceso que el tuyo.');
        }
      }
      if (otherMemberships === 0) {
        const related = await countAuthoredRecords(tx, id);
        if (related.length) {
          throw new ApiError(409, 'HAS_RELATED_RECORDS', `No se puede borrar: tiene registros relacionados (${related.join(', ')}). Bórralos primero.`);
        }
      }
      await record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'user.purge',
        subjectId: id,
      });
      try {
        if (otherMemberships > 0) {
          await tx.branchMember.deleteMany({ where: { organizationId: tenant.organizationId, userId: id } });
          await tx.member.delete({ where: { id: member.id } });
        } else {
          await tx.user.delete({ where: { id } });
        }
      } catch (error) {
        if (isForeignKeyConflict(error)) {
          throw new ApiError(409, 'HAS_RELATED_RECORDS', 'No se puede borrar: tiene registros relacionados. Bórralos primero.');
        }
        throw error;
      }
    });
    invalidateTenantAccess(tenant.organizationId, id);
    res.status(204).end();
  } catch (error) { next(error); }
});

usersRouter.post('/:id/pin', async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    if (!puede(tenant.permissions, 'users:write')) throw new ApiError(403, 'FORBIDDEN', 'Insufficient permissions');
    const { id } = userParams.parse(req.params);
    const member = await prisma.member.findFirst({
      where: { organizationId: tenant.organizationId, userId: id },
      select: { id: true },
    });
    if (!member) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found in this organization');

    const recoveryPin = createPin();
    const pinUpdatedAt = new Date();
    await prisma.user.update({
      where: { id },
      data: {
        passwordPinEncrypted: recoveryPin.encrypted,
        passwordPinAttempts: 0,
        passwordPinLockedAt: null,
        passwordPinUpdatedAt: pinUpdatedAt,
      },
    });
    await withTenant(tenant.organizationId, (tx) =>
      record(tx, {
        organizationId: tenant.organizationId,
        actorId: tenant.userId,
        action: 'user.pin.regenerate',
        subjectId: id,
      }),
    );

    res.json({ pin: recoveryPin.pin, pinUpdatedAt });
  } catch (error) { next(error); }
});
