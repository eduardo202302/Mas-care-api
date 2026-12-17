-- Centro médico principal de cada médico (a lo sumo uno activo por médico).
ALTER TABLE "doctor_medical_centers" ADD COLUMN "is_primary" BOOLEAN NOT NULL DEFAULT false;
