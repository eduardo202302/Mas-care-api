-- "open" = Pendiente, "in_progress" = En proceso, "done" = Terminada.
ALTER TYPE "TaskStatus" ADD VALUE IF NOT EXISTS 'in_progress' AFTER 'open';
