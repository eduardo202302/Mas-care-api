import './db-guard.js';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { noticeScenario } from './helpers/notice-scenario.js';

const enabled = process.env.RUN_DB_TESTS === '1';
const password = 'MaxCareDev-2026!';

async function login(role: string) {
  const agent = request.agent(app);
  await agent.post('/api/auth/sign-in/email').send({ email: `${role}.a@maxcare.test`, password }).expect(200);
  return agent;
}

type Pipeline = { name: string; stages: { id: string; name: string; system_status: string; cycle_count: number }[] };

describe.skipIf(!enabled)('pipeline (etapas fijas)', () => {
  it('devuelve las etapas por defecto y no permite editarlas', async () => {
    const agent = await login('owner');
    const current = (await agent.get('/api/v1/pipelines/refill-cycles').expect(200)).body as Pipeline;
    expect(current.stages.map((s) => s.name)).toEqual(
      expect.arrayContaining(['Pendiente', 'Avisado', 'Confirmado', 'Cancelado', 'Preparado', 'Entregado a Mensajero', 'Retiro Paciente', 'Compra Externa', 'Entregado Paciente']),
    );
    await agent.put('/api/v1/pipelines/refill-cycles').send({ name: current.name, stages: [] }).expect(404);
  });

  it('archiva un ciclo en una etapa de su columna y rechaza la de otra', async () => {
    const s = await noticeScenario({ consent: false });
    const agent = s.agent;
    const stages = ((await agent.get('/api/v1/pipelines/refill-cycles').expect(200)).body as Pipeline).stages;
    const column = s.cycle.status as string;
    const own = stages.find((x) => x.system_status === column)!;
    const other = stages.find((x) => x.system_status !== column)!;
    try {
      await agent.patch(`/api/v1/cycles/${s.cycle.id}/stage`).send({ stage_id: other.id }).expect(400);
      await agent.patch(`/api/v1/cycles/${s.cycle.id}/stage`).send({ stage_id: own.id }).expect(200);
    } finally {
      await agent.patch(`/api/v1/cycles/${s.cycle.id}/stage`).send({ stage_id: null });
      await s.cleanup();
    }
  });
});
