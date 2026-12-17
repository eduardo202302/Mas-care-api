-- Compañía: mensajero obligatorio y datos de transferencia. Paciente: mensajero asignado.
ALTER TABLE "organization" ADD COLUMN "requires_courier" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "organization" ADD COLUMN "transfer_details" JSONB;

ALTER TABLE "patients" ADD COLUMN "courier_user_id" TEXT;
ALTER TABLE "patients" ADD CONSTRAINT "patients_courier_user_id_fkey" FOREIGN KEY ("courier_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "patients_organization_id_courier_user_id_idx" ON "patients"("organization_id", "courier_user_id");
