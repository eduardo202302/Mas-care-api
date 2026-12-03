-- El canal de comunicación del paciente pasa a ser opcional: sin valor, el seguimiento no sugiere ninguno.
ALTER TABLE "patients" ALTER COLUMN "preferred_channel" DROP NOT NULL;
ALTER TABLE "patients" ALTER COLUMN "preferred_channel" DROP DEFAULT;

-- 'whatsapp' era el valor por defecto de todos los pacientes, no una elección: se limpia.
UPDATE "patients" SET "preferred_channel" = NULL WHERE "preferred_channel" = 'whatsapp';
