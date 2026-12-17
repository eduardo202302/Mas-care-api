-- Orden de creación: número de la reposición dentro de su día y sucursal (empieza en 1 cada día).
ALTER TABLE "refill_cycles" ADD COLUMN "created_on" DATE, ADD COLUMN "created_order" INTEGER;
ALTER TABLE "refill_cycles_h" ADD COLUMN "created_on" DATE, ADD COLUMN "created_order" INTEGER;
CREATE INDEX "refill_cycles_created_order_idx"
  ON "refill_cycles"("organization_id", "branch_id", "created_on", "created_order");

-- Reposiciones existentes: se numeran por día de creación (hora de Santo Domingo) y sucursal.
DO $$
DECLARE
  org RECORD;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    UPDATE "refill_cycles" c
    SET "created_on" = x."day", "created_order" = x."n"
    FROM (
      SELECT "id",
             (("created_at" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Santo_Domingo')::date AS "day",
             ROW_NUMBER() OVER (
               PARTITION BY "branch_id", (("created_at" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Santo_Domingo')::date
               ORDER BY "created_at", "id"
             ) AS "n"
      FROM "refill_cycles"
      WHERE "organization_id" = org."id"
    ) x
    WHERE c."id" = x."id";
  END LOOP;
END $$;
