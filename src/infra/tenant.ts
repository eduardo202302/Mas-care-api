import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { prisma } from './prisma.js';
import { ApiError } from './errors.js';
import type { PermissionSet } from '../domain/permissions.js';
import { getRoleAccess } from './role-access.js';
import { isPlatformOwner } from '../domain/platform-owner.js';
import { ensureOrganizationMaster } from '../modules/roles/system-roles.js';

declare global {
  // Express's type augmentation requires a global namespace declaration.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { tenant?: { userId: string; organizationId: string; permissions: PermissionSet; allBranches: boolean; roleId: string | null; sessionId: string; user: { id: string; name: string; email: string } } }
  }
}

// Membership and company status are read on every request, and each read against the remote
// database is a round trip, so they are cached briefly. Changes made through the Users and
// Companies screens clear the entry right away; the short TTL only bounds how long another
// server instance could keep serving stale data.
const TTL_MS = 10_000;
const membershipCache = new Map<string, { member: { roleId: string | null; isActive: boolean }; companyStatus: string | null | undefined; expiresAt: number }>();

export function invalidateTenantAccess(organizationId: string, userId?: string) {
  if (userId) membershipCache.delete(`${organizationId}:${userId}`);
  else for (const key of membershipCache.keys()) if (key.startsWith(`${organizationId}:`)) membershipCache.delete(key);
}

export async function resolveTenant(req: Request, _res: Response, next: NextFunction) {
  try {
    const session = await (await import('./auth.js')).auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
    let orgId = session.session.activeOrganizationId;
    if (!orgId) {
      // Seeded and newly registered users commonly belong to exactly one
      // organization. Use it as their default; users with multiple memberships
      // must choose an active organization explicitly.
      const memberships = await prisma.member.findMany({
        where: { userId: session.user.id },
        select: { organizationId: true },
        take: 2,
      });
      if (memberships.length === 1) orgId = memberships[0]!.organizationId;
    }
    if (!orgId) throw new ApiError(403, 'ORGANIZATION_REQUIRED', 'Select an active organization');
    const cacheKey = `${orgId}:${session.user.id}`;
    let cached = membershipCache.get(cacheKey);
    if (!cached || cached.expiresAt <= Date.now()) {
      const [found, company] = await Promise.all([
        prisma.member.findFirst({ where: { userId: session.user.id, organizationId: orgId }, select: { roleId: true, isActive: true } }),
        prisma.organization.findUnique({ where: { id: orgId }, select: { status: true } }),
      ]);
      if (!found) throw new ApiError(403, 'TENANT_FORBIDDEN', 'Organization access denied');
      cached = { member: found, companyStatus: company?.status, expiresAt: Date.now() + TTL_MS };
      if (found.roleId) membershipCache.set(cacheKey, cached);
    }
    const { member, companyStatus } = cached;
    if (companyStatus === 'inactive' && !isPlatformOwner(session.user.email)) {
      throw new ApiError(403, 'COMPANY_INACTIVE', 'Tu compañía está inactiva. Contacta a un administrador.');
    }
    if (!member.isActive) throw new ApiError(403, 'USER_INACTIVE', 'Tu usuario está inactivo. Contacta a un administrador.');
    // A member without a role in an organization nobody administers yet (a brand-new one) becomes its Master.
    let roleId = member.roleId;
    if (!roleId) {
      await ensureOrganizationMaster(orgId);
      roleId = (await prisma.member.findFirst({ where: { userId: session.user.id, organizationId: orgId }, select: { roleId: true } }))?.roleId ?? null;
    }
    const access = roleId ? await getRoleAccess(orgId, roleId) : { permissions: new Set() as PermissionSet, allBranches: false };
    req.tenant = {
      userId: session.user.id,
      organizationId: orgId,
      permissions: access.permissions,
      allBranches: access.allBranches,
      roleId,
      sessionId: session.session.id,
      user: { id: session.user.id, name: session.user.name, email: session.user.email },
    };
    next();
  } catch (error) { next(error); }
}
