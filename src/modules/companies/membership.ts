import { randomUUID } from 'node:crypto';
import { withTenant } from '../../infra/prisma.js';
import { ensureMasterRole } from '../roles/system-roles.js';

/** Makes the user a member of the organization, as Master when they have no role yet. */
export async function ensureMasterMembership(organizationId: string, userId: string): Promise<void> {
  await withTenant(organizationId, async (tx) => {
    const master = await ensureMasterRole(tx, organizationId);
    const existing = await tx.member.findFirst({ where: { organizationId, userId }, select: { id: true, roleId: true } });
    if (!existing) {
      await tx.member.create({
        data: { id: randomUUID(), organizationId, userId, roleId: master.id, createdAt: new Date() },
      });
    } else if (!existing.roleId) {
      await tx.member.update({ where: { id: existing.id }, data: { roleId: master.id } });
    }
  }, userId);
}
