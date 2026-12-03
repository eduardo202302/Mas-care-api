import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { hashPassword } from '@better-auth/utils/password';
import { prisma, withTenant } from '../src/infra/prisma.js';
import { menuItemId, menuSeeds } from '../src/domain/menu-defaults.js';
import { createPin } from '../src/infra/pin-crypto.js';
import {
  REFILL_PIPELINE_DESCRIPTION,
  REFILL_PIPELINE_KEY,
  REFILL_PIPELINE_NAME,
  refillStageDefaults,
} from '../src/modules/pipelines/defaults.js';
import { initializeOrganization } from '../src/modules/organizations/initialize.js';

// Minimal seed: the menu, the board stages, one company ("master") with one branch ("master"), its Master role and
// one user ("master"). No patients, medications or templates. Idempotent.
if (process.env.NODE_ENV !== 'development') throw new Error('Refusing to seed outside development');

const EMAIL = 'master@maxcare.test';
const USERNAME = 'master';
const PASSWORD = 'ik2020';
const ORGANIZATION = 'master';
const BRANCH = 'master';

/** Deja en el menú solo las pantallas de `menuSeeds`: borra el resto (y sus permisos de rol), crea las que falten y reubica las existentes. */
async function seedMenu() {
  const toRow = (seed: (typeof menuSeeds)[number]) => ({
    id: menuItemId(seed.key),
    key: seed.key,
    label: seed.label,
    path: seed.path,
    icon: seed.icon,
    order: seed.order,
    permission: seed.permission,
    parentId: seed.parentKey ? menuItemId(seed.parentKey) : null,
    isActive: true,
  });
  const keys = menuSeeds.map((seed) => seed.key);
  // Los hijos se borran antes que sus grupos (el padre está en onDelete: Restrict).
  await prisma.menuItem.deleteMany({ where: { key: { notIn: keys }, parentId: { not: null } } });
  await prisma.menuItem.deleteMany({ where: { key: { notIn: keys } } });
  // Groups first so children can point at them.
  await prisma.menuItem.createMany({ data: menuSeeds.filter((seed) => !seed.parentKey).map(toRow), skipDuplicates: true });
  await prisma.menuItem.createMany({ data: menuSeeds.filter((seed) => seed.parentKey).map(toRow), skipDuplicates: true });
  for (const seed of menuSeeds) {
    const { id, ...data } = toRow(seed);
    await prisma.menuItem.update({ where: { id }, data });
  }
  return prisma.menuItem.count({ where: { isActive: true } });
}

/**
 * The account is written directly instead of through sign-up: Better Auth rejects passwords
 * shorter than 8 characters on sign-up, and this dev password has 6. Signing in does not
 * apply that rule.
 */
async function seedUser() {
  const passwordHash = await hashPassword(PASSWORD);
  const existing = await prisma.user.findUnique({ where: { email: EMAIL } });
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { name: USERNAME, username: USERNAME, emailVerified: true } });
    const account = await prisma.account.findFirst({ where: { userId: existing.id, providerId: 'credential' } });
    if (account) await prisma.account.update({ where: { id: account.id }, data: { password: passwordHash } });
    else await prisma.account.create({ data: { id: randomUUID(), accountId: existing.id, providerId: 'credential', userId: existing.id, password: passwordHash } });
    return { id: existing.id, pin: null };
  }
  const id = randomUUID();
  const pin = createPin();
  await prisma.user.create({
    data: {
      id,
      name: USERNAME,
      email: EMAIL,
      emailVerified: true,
      username: USERNAME,
      passwordPinEncrypted: pin.encrypted,
      passwordPinUpdatedAt: new Date(),
      accounts: { create: { id: randomUUID(), accountId: id, providerId: 'credential', password: passwordHash } },
    },
  });
  return { id, pin: pin.pin };
}

/** Deja en el tablero solo las etapas de `refillStageDefaults`: crea o corrige las que falten y borra el resto (sus reposiciones pasan a la etapa por defecto de su columna). */
async function seedPipeline(organizationId: string) {
  return withTenant(organizationId, async (tx) => {
    const pipeline = await tx.pipeline.findFirst({ where: { key: REFILL_PIPELINE_KEY }, include: { stages: true } })
      ?? await tx.pipeline.create({
        data: { organizationId, key: REFILL_PIPELINE_KEY, name: REFILL_PIPELINE_NAME, description: REFILL_PIPELINE_DESCRIPTION },
        include: { stages: true },
      });
    const names = refillStageDefaults.map((stage) => stage.name);
    const stale = pipeline.stages.filter((stage) => !names.includes(stage.name as (typeof names)[number])).map((stage) => stage.id);
    if (stale.length) {
      await tx.refillCycle.updateMany({ where: { stageId: { in: stale } }, data: { stageId: null } });
      await tx.pipelineStage.deleteMany({ where: { id: { in: stale } } });
    }
    for (const [position, stage] of refillStageDefaults.entries()) {
      const data = { systemStatus: stage.systemStatus, color: stage.color, position, isInitial: 'isInitial' in stage };
      const existing = pipeline.stages.find((row) => row.name === stage.name && !stale.includes(row.id));
      if (existing) await tx.pipelineStage.update({ where: { id: existing.id }, data });
      else await tx.pipelineStage.create({ data: { organizationId, pipelineId: pipeline.id, name: stage.name, ...data } });
    }
    return tx.pipelineStage.count({ where: { pipelineId: pipeline.id } });
  });
}

async function seedOrganization(userId: string) {
  const organization = await prisma.organization.findFirst({ where: { slug: ORGANIZATION } })
    ?? await prisma.organization.create({ data: { id: randomUUID(), name: ORGANIZATION, slug: ORGANIZATION, createdAt: new Date() } });
  const member = await prisma.member.findFirst({ where: { organizationId: organization.id, userId } });
  if (!member) await prisma.member.create({ data: { id: randomUUID(), organizationId: organization.id, userId, createdAt: new Date() } });
  // Company PIN, domain and settings, plus the Master role (all permissions, branches and menu),
  // which goes to the first member without a role.
  await initializeOrganization(organization.id, { name: ORGANIZATION, email: EMAIL });
  await withTenant(organization.id, async (tx) => {
    const branch = await tx.branch.findFirst({ where: { name: BRANCH, archivedAt: null } });
    if (!branch) await tx.branch.create({ data: { organizationId: organization.id, name: BRANCH } });
  });
  const stages = await seedPipeline(organization.id);
  return { ...(await prisma.organization.findUniqueOrThrow({ where: { id: organization.id }, select: { id: true, pin: true } })), stages };
}

try {
  const menuItems = await seedMenu();
  const user = await seedUser();
  const organization = await seedOrganization(user.id);
  console.info(`Seeded: ${menuItems} menu items, ${organization.stages} board stages, company "${ORGANIZATION}" (PIN ${organization.pin}), branch "${BRANCH}", role Master`);
  console.info(`Login: ${EMAIL} / ${PASSWORD}${user.pin ? ` (recovery PIN ${user.pin})` : ''}`);
} finally {
  await prisma.$disconnect();
}
