-- Las etapas «Retiro Cliente» y «Entregado Cliente» pasan a llamarse «Retiro Paciente» y «Entregado Paciente». Idempotente.
DO $$
DECLARE
  org RECORD;
  pipe RECORD;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' AND "organization_id" = org."id" LOOP
      UPDATE "pipeline_stages" SET "name" = 'Retiro Paciente'
      WHERE "pipeline_id" = pipe."id" AND lower(trim("name")) = 'retiro cliente'
        AND NOT EXISTS (
          SELECT 1 FROM "pipeline_stages" other
          WHERE other."pipeline_id" = pipe."id" AND lower(trim(other."name")) = 'retiro paciente'
        );
      UPDATE "pipeline_stages" SET "name" = 'Entregado Paciente'
      WHERE "pipeline_id" = pipe."id" AND lower(trim("name")) = 'entregado cliente'
        AND NOT EXISTS (
          SELECT 1 FROM "pipeline_stages" other
          WHERE other."pipeline_id" = pipe."id" AND lower(trim(other."name")) = 'entregado paciente'
        );
    END LOOP;
  END LOOP;
END $$;
