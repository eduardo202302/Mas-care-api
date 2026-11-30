-- Nueva etapa de cierre «Entregado Cliente»: es la única donde una reposición queda cerrada.
-- «Retiro Cliente» pasa a la columna Preparado (paso previo, abierto). Idempotente.
DO $$
DECLARE
  org RECORD;
  pipe RECORD;
  closed_id TEXT;
  last_pos INT;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' AND "organization_id" = org."id" LOOP

      UPDATE "pipeline_stages" SET "system_status" = 'prepared'
      WHERE "pipeline_id" = pipe."id" AND "system_status" = 'closed' AND lower("name") = 'retiro cliente';

      SELECT "id" INTO closed_id FROM "pipeline_stages"
      WHERE "pipeline_id" = pipe."id" AND lower("name") = 'entregado cliente' LIMIT 1;
      IF closed_id IS NULL THEN
        closed_id := gen_random_uuid()::text;
        SELECT COALESCE(MAX("position"), -1) + 1 INTO last_pos FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id";
        INSERT INTO "pipeline_stages" ("id", "organization_id", "pipeline_id", "system_status", "name", "color", "position", "is_initial")
        VALUES (closed_id, org."id", pipe."id", 'closed', 'Entregado Cliente', '#16a34a', last_pos, false);
      END IF;

      UPDATE "refill_cycles" SET "stage_id" = closed_id
      WHERE "organization_id" = org."id" AND "status" IN ('delivered', 'not_picked_up')
        AND ("stage_id" IS NULL OR "stage_id" IN (SELECT "id" FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND "system_status" <> 'closed'));

    END LOOP;
  END LOOP;
END $$;
