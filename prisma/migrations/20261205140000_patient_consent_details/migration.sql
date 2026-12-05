-- Consentimiento con más detalle: tratamiento al que aplica, fin de la vigencia, forma de pago
-- y archivo de evidencia. La tabla es de solo-agregar, así que todo se guarda al crear el registro.
ALTER TABLE "patient_consents"
  ADD COLUMN "treatment_id" TEXT,
  ADD COLUMN "valid_until" DATE,
  ADD COLUMN "payment_method" TEXT,
  ADD COLUMN "evidence_file_name" TEXT,
  ADD COLUMN "evidence_file_type" TEXT,
  ADD COLUMN "evidence_file_size" INTEGER,
  ADD COLUMN "evidence_file_path" TEXT;
