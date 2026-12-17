-- Consentimiento de comunicación: un registro por canal (con su forma de pago y evidencia) en vez de una lista de canales en el paciente.
CREATE TABLE "patient_contact_consents" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "channel" "ContactChannel" NOT NULL,
    "payment_method" TEXT,
    "evidence" TEXT,
    "evidence_file_name" TEXT,
    "evidence_file_type" TEXT,
    "evidence_file_size" INTEGER,
    "evidence_file_path" TEXT,
    "recorded_by" TEXT NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patient_contact_consents_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "patient_contact_consents_organization_id_id_key" ON "patient_contact_consents"("organization_id", "id");
CREATE UNIQUE INDEX "patient_contact_consents_patient_id_channel_key" ON "patient_contact_consents"("patient_id", "channel");
CREATE INDEX "patient_contact_consents_organization_id_patient_id_idx" ON "patient_contact_consents"("organization_id", "patient_id");

ALTER TABLE "patient_contact_consents" ADD CONSTRAINT "patient_contact_consents_organization_id_patient_id_fkey" FOREIGN KEY ("organization_id", "patient_id") REFERENCES "patients"("organization_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "patient_contact_consents" ADD CONSTRAINT "patient_contact_consents_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "patient_contact_consents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "patient_contact_consents" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_patient_contact_consents ON "patient_contact_consents"
  USING (organization_id = current_setting('app.organization_id', true))
  WITH CHECK (organization_id = current_setting('app.organization_id', true));

-- Los canales ya guardados en el paciente pasan a ser un consentimiento por canal.
INSERT INTO "patient_contact_consents" ("id", "organization_id", "patient_id", "channel", "recorded_by", "recorded_at")
SELECT gen_random_uuid()::text, p."organization_id", p."id", c.channel, p."contact_consent_by", COALESCE(p."contact_consent_at", CURRENT_TIMESTAMP)
FROM "patients" p
CROSS JOIN LATERAL unnest(p."contact_consent_channels") AS c(channel)
WHERE p."contact_consent_by" IS NOT NULL;

ALTER TABLE "patients"
  DROP COLUMN "contact_consent_channels",
  DROP COLUMN "contact_consent_at",
  DROP COLUMN "contact_consent_by";
