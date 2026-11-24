-- Etapa inicial "Creado" del tablero de reposiciones.
ALTER TABLE "pipeline_stages" ADD COLUMN "is_initial" BOOLEAN NOT NULL DEFAULT false;

-- Cada organización que ya tiene su tablero recibe la etapa "Creado" justo
-- después de la primera etapa de "Por avisar" (así las reposiciones sin etapa
-- siguen siendo "Por avisar"). Si ya tenía una etapa llamada "Creado", solo se marca.
-- Las organizaciones nuevas la reciben al crearse su tablero.
DO $$
DECLARE
  org RECORD;
  pipe RECORD;
  anchor INT;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' LOOP
      IF EXISTS (SELECT 1 FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND lower("name") = 'creado') THEN
        UPDATE "pipeline_stages" SET "is_initial" = true
        WHERE "pipeline_id" = pipe."id" AND lower("name") = 'creado' AND "system_status" = 'to_notify';
      ELSE
        SELECT COALESCE(MIN("position"), -1) INTO anchor
        FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND "system_status" = 'to_notify';
        UPDATE "pipeline_stages" SET "position" = "position" + 1
        WHERE "pipeline_id" = pipe."id" AND "position" > anchor;
        INSERT INTO "pipeline_stages" ("id", "organization_id", "pipeline_id", "system_status", "name", "color", "position", "is_initial")
        VALUES (gen_random_uuid()::text, org."id", pipe."id", 'to_notify', 'Creado', '#0891b2', anchor + 1, true);
      END IF;
    END LOOP;
  END LOOP;
END $$;
