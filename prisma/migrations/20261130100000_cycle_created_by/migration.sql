-- Quién creó cada reposición. Las creadas automáticamente por el sistema quedan en NULL.
ALTER TABLE "refill_cycles" ADD COLUMN "created_by_user_id" TEXT;

ALTER TABLE "refill_cycles"
  ADD CONSTRAINT "refill_cycles_created_by_user_id_fkey"
  FOREIGN KEY ("created_by_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Reposiciones existentes: el autor de la actividad que registró su creación manual.
UPDATE "refill_cycles" c
SET "created_by_user_id" = a."author_id"
FROM (
  SELECT DISTINCT ON ("cycle_id") "cycle_id", "author_id"
  FROM "activities"
  WHERE "cycle_id" IS NOT NULL
    AND "author_id" IS NOT NULL
    AND (
      "type" = 'treatment_created'
      OR ("type" = 'treatment_updated' AND "metadata"->>'created_cycle_id' = "cycle_id" AND COALESCE("metadata"->>'auto_generated', 'false') <> 'true')
    )
  ORDER BY "cycle_id", "occurred_at" ASC
) a
WHERE c."id" = a."cycle_id";
