-- CreateTable
CREATE TABLE "dose_units" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dose_units_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dose_units_organization_id_id_key" ON "dose_units"("organization_id", "id");
CREATE UNIQUE INDEX "dose_units_organization_id_name_key" ON "dose_units"("organization_id", "name");

-- AddForeignKey
ALTER TABLE "dose_units" ADD CONSTRAINT "dose_units_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "dose_units" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "dose_units" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_dose_units ON "dose_units"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));
