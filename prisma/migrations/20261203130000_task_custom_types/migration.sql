-- Tipos de tarea personalizados: cada compañía define los suyos; una tarea con uno de ellos usa type = 'other'.
CREATE TABLE "task_custom_types" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_custom_types_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "task_custom_types_organization_id_id_key" ON "task_custom_types"("organization_id", "id");
CREATE UNIQUE INDEX "task_custom_types_organization_id_name_key" ON "task_custom_types"("organization_id", "name");

ALTER TABLE "task_custom_types" ADD CONSTRAINT "task_custom_types_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "task_custom_types" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "task_custom_types" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_task_custom_types ON "task_custom_types"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

ALTER TABLE "tasks" ADD COLUMN "custom_type_id" TEXT;
ALTER TABLE "tasks_h" ADD COLUMN "custom_type_id" TEXT;

ALTER TABLE "tasks"
  ADD CONSTRAINT "tasks_custom_type_id_fkey"
  FOREIGN KEY ("custom_type_id") REFERENCES "task_custom_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;
