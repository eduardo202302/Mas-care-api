-- "rescheduled" = Reagendada: solo se asigna al reagendar una tarea vencida.
ALTER TYPE "TaskStatus" ADD VALUE IF NOT EXISTS 'rescheduled' AFTER 'paused';
