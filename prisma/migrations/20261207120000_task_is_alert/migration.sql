-- Alertas de seguimiento al paciente: funcionan como una tarea (mismos estados) pero solo se ven dentro del seguimiento.
ALTER TABLE "tasks" ADD COLUMN "is_alert" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "tasks_h" ADD COLUMN "is_alert" BOOLEAN NOT NULL DEFAULT false;
