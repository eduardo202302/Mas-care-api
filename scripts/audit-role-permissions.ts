import 'dotenv/config';
import { prisma, withTenant } from '../src/infra/prisma.js';
import { loadCatalog, isMasterRole } from '../src/modules/roles/system-roles.js';
import { derivePermissions } from '../src/domain/screen-permissions.js';

// READ-ONLY. Roles are now defined by their screens and `Role.permissions` is derived from them
// when a role is saved. Existing roles keep their stored permissions until someone saves them
// again; this lists, per role, what that save would drop (legacy-only) or add (derived-only), so
// it can be reviewed before roles are re-saved. It never writes to the database.
async function main() {
  const catalog = await loadCatalog();
  const organizations = await prisma.organization.findMany({ select: { id: true, slug: true } });
  for (const organization of organizations) {
    await withTenant(organization.id, async (tx) => {
      const roles = await tx.role.findMany({ include: { menuItems: true } });
      for (const role of roles) {
        if (isMasterRole(role)) continue;
        const derived = new Set<string>(derivePermissions(role.menuItems, catalog));
        const stored = new Set(role.permissions);
        const lost = [...stored].filter((action) => !derived.has(action));
        const gained = [...derived].filter((action) => !stored.has(action));
        if (!lost.length && !gained.length) continue;
        console.log(`${organization.slug} / ${role.name}: screens=${role.menuItems.length}`);
        if (lost.length) console.log(`  se perderían al guardar: ${lost.join(', ')}`);
        if (gained.length) console.log(`  se agregarían al guardar: ${gained.join(', ')}`);
      }
    });
  }
}

main().finally(() => prisma.$disconnect());
