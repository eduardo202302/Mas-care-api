CREATE TABLE "cycle_status_events" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "cycle_id" TEXT NOT NULL,
    "treatment_id" TEXT NOT NULL,
    "from_state" TEXT,
    "to_state" TEXT NOT NULL,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT,
    "channel" TEXT,
    "contact_name" TEXT,
    "note" TEXT,
    "delivered_by" TEXT,
    "pharmacy" TEXT,
    "purchased_on" DATE,
    "quantity" DECIMAL(10,2),

    CONSTRAINT "cycle_status_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cycle_status_events_organization_id_id_key" ON "cycle_status_events"("organization_id", "id");
CREATE INDEX "cycle_status_events_organization_id_cycle_id_occurred_at_idx" ON "cycle_status_events"("organization_id", "cycle_id", "occurred_at");

ALTER TABLE "cycle_status_events" ADD CONSTRAINT "cycle_status_events_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "refill_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "cycle_status_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cycle_status_events" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_cycle_status_events ON "cycle_status_events"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));
