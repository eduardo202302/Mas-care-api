-- Consentimiento de comunicación: canales por los que el paciente aceptó que lo contacten, quién lo registró y cuándo.
ALTER TABLE "patients"
  ADD COLUMN "contact_consent_channels" "ContactChannel"[] NOT NULL DEFAULT ARRAY[]::"ContactChannel"[],
  ADD COLUMN "contact_consent_at" TIMESTAMP(3),
  ADD COLUMN "contact_consent_by" TEXT;
