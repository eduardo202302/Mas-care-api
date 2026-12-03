-- "paused" = En pausa. El resto: open = Pendiente, in_progress = En proceso, done = Completada, cancelled = Cancelada.
ALTER TYPE "TaskStatus" ADD VALUE IF NOT EXISTS 'paused' AFTER 'in_progress';
