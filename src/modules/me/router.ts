import { Router, type Request } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { z } from 'zod';
import { auth } from '../../infra/auth.js';
import { ApiError } from '../../infra/errors.js';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { ensureMasterMembership } from '../companies/membership.js';
import { prisma, withTenant } from '../../infra/prisma.js';
import { resolveTenant } from '../../infra/tenant.js';
import { isPlatformOwner } from '../../domain/platform-owner.js';
import { readTransferAccounts } from '../../schemas/company.js';
import { resolveVisibleMenu, withPlatformOwnerGrants } from '../../domain/menu-tree.js';
import { findMemberRole, loadCatalog, loadGrants } from '../roles/system-roles.js';

export const meRouter = Router();

async function requireSession(req: Request) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
  return session;
}

// Companies the user can enter: every one for the platform owner, otherwise their memberships.
meRouter.get('/organizations', async (req, res, next) => {
  try {
    const session = await requireSession(req);
    const where = isPlatformOwner(session.user.email)
      ? { status: 'active' as const }
      : { status: 'active' as const, members: { some: { userId: session.user.id } } };
    const organizations = await prisma.organization.findMany({
      where,
      select: { id: true, name: true, logo: true },
      orderBy: { name: 'asc' },
    });
    // The company to start on when the session has none: the oldest membership, so the owner
    // lands on their own company rather than the first one alphabetically.
    // An active company set on the session counts only while it is still active.
    const activeId = organizations.some((organization) => organization.id === session.session.activeOrganizationId)
      ? session.session.activeOrganizationId
      : null;
    const firstMembership = activeId
      ? null
      : await prisma.member.findFirst({
          where: { userId: session.user.id, organization: { status: 'active' } },
          orderBy: { createdAt: 'asc' },
          select: { organizationId: true },
        });
    const defaultOrganizationId = activeId ?? firstMembership?.organizationId ?? organizations[0]?.id ?? null;
    res.json({ data: organizations, defaultOrganizationId });
  } catch (error) { next(error); }
});

// Switching company: the platform owner can enter any company without being a member, so
// better-auth's own set-active (which requires membership) cannot be used for them.
meRouter.post('/active-organization', async (req, res, next) => {
  try {
    const session = await requireSession(req);
    const { organizationId } = z.object({ organizationId: z.string().min(1) }).parse(req.body);
    const organization = await prisma.organization.findUnique({ where: { id: organizationId }, select: { id: true, status: true } });
    if (!organization) throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Compañía no encontrada.');
    if (organization.status !== 'active') throw new ApiError(400, 'COMPANY_INACTIVE', 'Esta compañía no está activa.');
    if (isPlatformOwner(session.user.email)) {
      await ensureMasterMembership(organizationId, session.user.id);
    } else if (!(await prisma.member.findFirst({ where: { organizationId, userId: session.user.id }, select: { id: true } }))) {
      throw new ApiError(403, 'TENANT_FORBIDDEN', 'Organization access denied');
    }
    await prisma.session.update({ where: { id: session.session.id }, data: { activeOrganizationId: organizationId } });
    res.status(204).end();
  } catch (error) { next(error); }
});

meRouter.get('/', resolveTenant, async (req, res, next) => {
  try {
    const tenant = req.tenant!;
    const platformOwner = isPlatformOwner(tenant.user.email);
    const permissions: string[] = platformOwner
      ? [...tenant.permissions, 'companies:read', 'companies:write', 'menu:write']
      : [...tenant.permissions];
    const catalog = await loadCatalog();
    // Branches and role share one transaction: each extra one costs several round trips.
    const [organization, { branches, roleInfo }] = await Promise.all([
      prisma.organization.findUniqueOrThrow({ where: { id: tenant.organizationId }, select: { id: true, name: true, googleMapsApiKey: true, appliesCedula: true, requiresCourier: true, transferDetails: true } }),
      withTenant(tenant.organizationId, async (tx) => {
        const branchIds = await accessibleBranchIds(tx, tenant);
        const branches = await tx.branch.findMany({
          where: { organizationId: tenant.organizationId, archivedAt: null, ...(branchIds ? { id: { in: branchIds } } : {}) },
          select: { id: true, name: true, labelColor: true },
          orderBy: { name: 'asc' },
        });
        const role = await findMemberRole(tx, tenant);
        return { branches, roleInfo: { role, grants: role ? await loadGrants(tx, role, catalog) : [] } };
      }),
    ]);
    res.json({
      user: tenant.user,
      organization: { ...organization, transferDetails: readTransferAccounts(organization.transferDetails) },
      allBranches: tenant.allBranches,
      roleId: roleInfo.role?.id ?? null,
      roleName: roleInfo.role?.name ?? null,
      isPlatformOwner: platformOwner,
      branches,
      permissions,
      menu: resolveVisibleMenu(catalog, platformOwner ? withPlatformOwnerGrants(roleInfo.grants, catalog) : roleInfo.grants, new Set(permissions)),
    });
  } catch (error) { next(error); }
});
