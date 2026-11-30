-- La etapa de cierre del tablero pasa a llamarse «Retiro Cliente». Idempotente.
DO $$
DECLARE
  org RECORD;
  pipe RECORD;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' AND "organization_id" = org."id" LOOP
      UPDATE "pipeline_stages" SET "name" = 'Retiro Cliente'
      WHERE "pipeline_id" = pipe."id" AND "system_status" = 'closed' AND lower("name") IN ('entregado', 'entregado a cliente')
        AND NOT EXISTS (
          SELECT 1 FROM "pipeline_stages" other
          WHERE other."pipeline_id" = pipe."id" AND lower(other."name") = 'retiro cliente'
        );
    END LOOP;
  END LOOP;
END $$;
