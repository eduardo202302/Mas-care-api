-- Histórico de reposiciones: copia sin llaves foráneas de las reposiciones cerradas (Cancelado, Entregado Cliente, Compra Externa)
-- y de sus datos hijos. Mismas columnas e ids que las tablas originales; el job `archiveCycles` mueve las filas cada noche.

CREATE TABLE "refill_cycles_h" (LIKE "refill_cycles" INCLUDING DEFAULTS);
ALTER TABLE "refill_cycles_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "refill_cycles_h" ADD CONSTRAINT "refill_cycles_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "refill_cycles_h_numeric_id_key" ON "refill_cycles_h"("numeric_id");
CREATE INDEX "refill_cycles_h_organization_id_treatment_id_idx" ON "refill_cycles_h"("organization_id", "treatment_id");
CREATE INDEX "refill_cycles_h_organization_id_expected_on_idx" ON "refill_cycles_h"("organization_id", "expected_on");
CREATE INDEX "refill_cycles_h_organization_id_branch_id_closed_at_idx" ON "refill_cycles_h"("organization_id", "branch_id", "closed_at");
ALTER TABLE "refill_cycles_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "refill_cycles_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_refill_cycles_h ON "refill_cycles_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "cycle_status_events_h" (LIKE "cycle_status_events" INCLUDING DEFAULTS);
ALTER TABLE "cycle_status_events_h" ADD CONSTRAINT "cycle_status_events_h_pkey" PRIMARY KEY ("id");
CREATE INDEX "cycle_status_events_h_organization_id_cycle_id_idx" ON "cycle_status_events_h"("organization_id", "cycle_id");
ALTER TABLE "cycle_status_events_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cycle_status_events_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_cycle_status_events_h ON "cycle_status_events_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "deliveries_h" (LIKE "deliveries" INCLUDING DEFAULTS);
ALTER TABLE "deliveries_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "deliveries_h" ADD CONSTRAINT "deliveries_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "deliveries_h_numeric_id_key" ON "deliveries_h"("numeric_id");
CREATE INDEX "deliveries_h_organization_id_cycle_id_idx" ON "deliveries_h"("organization_id", "cycle_id");
ALTER TABLE "deliveries_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "deliveries_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_deliveries_h ON "deliveries_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "outbox_messages_h" (LIKE "outbox_messages" INCLUDING DEFAULTS);
ALTER TABLE "outbox_messages_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "outbox_messages_h" ADD CONSTRAINT "outbox_messages_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "outbox_messages_h_numeric_id_key" ON "outbox_messages_h"("numeric_id");
CREATE INDEX "outbox_messages_h_organization_id_cycle_id_idx" ON "outbox_messages_h"("organization_id", "cycle_id");
ALTER TABLE "outbox_messages_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "outbox_messages_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_outbox_messages_h ON "outbox_messages_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "notices_h" (LIKE "notices" INCLUDING DEFAULTS);
ALTER TABLE "notices_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "notices_h" ADD CONSTRAINT "notices_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "notices_h_numeric_id_key" ON "notices_h"("numeric_id");
CREATE UNIQUE INDEX "notices_h_outbox_id_key" ON "notices_h"("outbox_id");
CREATE INDEX "notices_h_organization_id_cycle_id_idx" ON "notices_h"("organization_id", "cycle_id");
ALTER TABLE "notices_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notices_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_notices_h ON "notices_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "incidents_h" (LIKE "incidents" INCLUDING DEFAULTS);
ALTER TABLE "incidents_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "incidents_h" ADD CONSTRAINT "incidents_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "incidents_h_numeric_id_key" ON "incidents_h"("numeric_id");
CREATE INDEX "incidents_h_organization_id_cycle_id_idx" ON "incidents_h"("organization_id", "cycle_id");
ALTER TABLE "incidents_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "incidents_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_incidents_h ON "incidents_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "whatsapp_inbound_h" (LIKE "whatsapp_inbound" INCLUDING DEFAULTS);
ALTER TABLE "whatsapp_inbound_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "whatsapp_inbound_h" ADD CONSTRAINT "whatsapp_inbound_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "whatsapp_inbound_h_numeric_id_key" ON "whatsapp_inbound_h"("numeric_id");
CREATE UNIQUE INDEX "whatsapp_inbound_h_provider_message_id_key" ON "whatsapp_inbound_h"("provider_message_id");
ALTER TABLE "whatsapp_inbound_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "whatsapp_inbound_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_whatsapp_inbound_h ON "whatsapp_inbound_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "activities_h" (LIKE "activities" INCLUDING DEFAULTS);
ALTER TABLE "activities_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "activities_h" ADD CONSTRAINT "activities_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "activities_h_numeric_id_key" ON "activities_h"("numeric_id");
CREATE INDEX "activities_h_organization_id_cycle_id_idx" ON "activities_h"("organization_id", "cycle_id");
ALTER TABLE "activities_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "activities_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_activities_h ON "activities_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

CREATE TABLE "tasks_h" (LIKE "tasks" INCLUDING DEFAULTS);
ALTER TABLE "tasks_h" ALTER COLUMN "numeric_id" DROP DEFAULT;
ALTER TABLE "tasks_h" ADD CONSTRAINT "tasks_h_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "tasks_h_numeric_id_key" ON "tasks_h"("numeric_id");
CREATE INDEX "tasks_h_organization_id_cycle_id_idx" ON "tasks_h"("organization_id", "cycle_id");
ALTER TABLE "tasks_h" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tasks_h" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_tasks_h ON "tasks_h"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));
