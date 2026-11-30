import 'dotenv/config'
import fs from 'node:fs'
import { PrismaClient } from '@prisma/client'
import { createDueCycles } from './src/jobs/createDueCycles.ts'
const p = new PrismaClient()
const data = JSON.parse(fs.readFileSync('created-treatments.tmp.json', 'utf8'))
for (const t of data.created) {
  const summary = await createDueCycles({ organizationId: data.org, treatmentId: t.id })
  const cycles = await p.$transaction(async tx => {
    await tx.$executeRaw`SELECT set_config('app.organization_id', ${data.org}, true)`
    return tx.refillCycle.findMany({ where: { treatmentId: t.id }, select: { status: true, closedAt: true, expectedOn: true, suggestedNoticeOn: true } })
  })
  console.log(t.label, '#' + t.numericId, summary, JSON.stringify(cycles))
}
await p.$disconnect(); process.exit(0)
