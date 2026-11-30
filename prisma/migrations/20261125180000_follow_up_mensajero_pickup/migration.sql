-- Seguimiento: fecha de recogida en el historial de estados, etapa «Entregado a Mensajero» (columna Preparado)
-- y la etapa de cierre pasa a llamarse «Entregado a Cliente». Idempotente.
ALTER TABLE "cycle_status_events" ADD COLUMN IF NOT EXISTS "pickup_on" DATE;

DO $$
DECLARE
  org RECORD;
  pipe RECORD;
  anchor INT;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' AND "organization_id" = org."id" LOOP

      UPDATE "pipeline_stages" SET "name" = 'Entregado a Cliente'
      WHERE "pipeline_id" = pipe."id" AND "system_status" = 'closed' AND lower("name") = 'entregado'
        AND NOT EXISTS (
          SELECT 1 FROM "pipeline_stages" other
          WHERE other."pipeline_id" = pipe."id" AND lower(other."name") = 'entregado a cliente'
        );

      IF NOT EXISTS (SELECT 1 FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND lower("name") = 'entregado a mensajero') THEN
        SELECT "position" INTO anchor
        FROM "pipeline_stages"
        WHERE "pipeline_id" = pipe."id" AND "system_status" = 'prepared' AND lower("name") = 'preparado'
        ORDER BY "position" LIMIT 1;
        IF anchor IS NULL THEN
          SELECT MIN("position") INTO anchor FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND "system_status" = 'prepared';
        END IF;
        IF anchor IS NOT NULL THEN
          UPDATE "pipeline_stages" SET "position" = "position" + 1
          WHERE "pipeline_id" = pipe."id" AND "position" > anchor;
          INSERT INTO "pipeline_stages" ("id", "organization_id", "pipeline_id", "system_status", "name", "color", "position", "is_initial")
          VALUES (gen_random_uuid()::text, org."id", pipe."id", 'prepared', 'Entregado a Mensajero', '#2563eb', anchor + 1, false);
        END IF;
      END IF;

    END LOOP;
  END LOOP;
END $$;
