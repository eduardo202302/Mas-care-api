ALTER TABLE "cycle_status_events" ADD COLUMN IF NOT EXISTS "delivered_at" TIMESTAMPTZ(6);
