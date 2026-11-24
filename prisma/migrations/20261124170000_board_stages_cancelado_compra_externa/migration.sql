-- Etapas del tablero de reposiciones:
--  * Se elimina "Por avisar": sus reposiciones (y las que no tenían etapa) pasan a "Creado".
--  * La etapa de cierre se llama "Entregado".
--  * Se agrega "Cancelado" después de "Confirmado" y "Compra Externa" después de "Preparado".
-- Es idempotente: si una organización ya tiene el resultado, no cambia nada.
DO $$
DECLARE
  org RECORD;
  pipe RECORD;
  initial_id TEXT;
  anchor INT;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    -- Se filtra por organización a propósito: el propietario de la base no pasa por la seguridad por fila y
    -- vería los pipelines de todas las organizaciones en cada vuelta.
    FOR pipe IN SELECT "id" FROM "pipelines" WHERE "key" = 'refill_cycles' AND "organization_id" = org."id" LOOP

      SELECT "id" INTO initial_id
      FROM "pipeline_stages"
      WHERE "pipeline_id" = pipe."id" AND "system_status" = 'to_notify' AND "is_initial"
      ORDER BY "position", "id"
      LIMIT 1;

      IF initial_id IS NOT NULL THEN
        UPDATE "refill_cycles" SET "stage_id" = initial_id
        WHERE "organization_id" = org."id"
          AND "status" = 'to_notify'
          AND ("stage_id" IS NULL OR "stage_id" IN (
            SELECT "id" FROM "pipeline_stages"
            WHERE "pipeline_id" = pipe."id" AND "system_status" = 'to_notify'
              AND NOT "is_initial" AND lower("name") = 'por avisar'
          ));

        -- Las que apuntan a la etapa por un estado viejo se sueltan antes de borrarla (la llave foránea lo exige).
        UPDATE "refill_cycles" SET "stage_id" = NULL
        WHERE "organization_id" = org."id"
          AND "status" <> 'to_notify'
          AND "stage_id" IN (
            SELECT "id" FROM "pipeline_stages"
            WHERE "pipeline_id" = pipe."id" AND "system_status" = 'to_notify'
              AND NOT "is_initial" AND lower("name") = 'por avisar'
          );

        DELETE FROM "pipeline_stages"
        WHERE "pipeline_id" = pipe."id" AND "system_status" = 'to_notify'
          AND NOT "is_initial" AND lower("name") = 'por avisar';
      END IF;

      UPDATE "pipeline_stages" SET "name" = 'Entregado'
      WHERE "pipeline_id" = pipe."id" AND "system_status" = 'closed'
        AND "name" = 'Entregado / No retirado'
        AND NOT EXISTS (
          SELECT 1 FROM "pipeline_stages" other
          WHERE other."pipeline_id" = pipe."id" AND lower(other."name") = 'entregado'
        );

      IF NOT EXISTS (SELECT 1 FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND lower("name") = 'cancelado') THEN
        SELECT MAX("position") INTO anchor
        FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND "system_status" = 'confirmed';
        IF anchor IS NOT NULL THEN
          UPDATE "pipeline_stages" SET "position" = "position" + 1
          WHERE "pipeline_id" = pipe."id" AND "position" > anchor;
          INSERT INTO "pipeline_stages" ("id", "organization_id", "pipeline_id", "system_status", "name", "color", "position", "is_initial")
          VALUES (gen_random_uuid()::text, org."id", pipe."id", 'confirmed', 'Cancelado', '#dc2626', anchor + 1, false);
        END IF;
      END IF;

      IF NOT EXISTS (SELECT 1 FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND lower("name") = 'compra externa') THEN
        SELECT MAX("position") INTO anchor
        FROM "pipeline_stages" WHERE "pipeline_id" = pipe."id" AND "system_status" = 'prepared';
        IF anchor IS NOT NULL THEN
          UPDATE "pipeline_stages" SET "position" = "position" + 1
          WHERE "pipeline_id" = pipe."id" AND "position" > anchor;
          INSERT INTO "pipeline_stages" ("id", "organization_id", "pipeline_id", "system_status", "name", "color", "position", "is_initial")
          VALUES (gen_random_uuid()::text, org."id", pipe."id", 'prepared', 'Compra Externa', '#0284c7', anchor + 1, false);
        END IF;
      END IF;

    END LOOP;
  END LOOP;
END $$;
