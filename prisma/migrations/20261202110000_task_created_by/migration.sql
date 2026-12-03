-- Quién creó cada tarea. Las generadas por el sistema quedan en NULL.
ALTER TABLE "tasks" ADD COLUMN "created_by_user_id" TEXT;
ALTER TABLE "tasks_h" ADD COLUMN "created_by_user_id" TEXT;

ALTER TABLE "tasks"
  ADD CONSTRAINT "tasks_created_by_user_id_fkey"
  FOREIGN KEY ("created_by_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Tareas existentes: el actor que quedó en la auditoría al crearlas manualmente.
UPDATE "tasks" t
SET "created_by_user_id" = a."actor_id"
FROM (
  SELECT DISTINCT ON ("subject_id") "subject_id", "actor_id"
  FROM "audit_log"
  WHERE "action" = 'task.create' AND "actor_id" IS NOT NULL AND "subject_id" IS NOT NULL
  ORDER BY "subject_id", "created_at" ASC
) a
WHERE t."id" = a."subject_id";
