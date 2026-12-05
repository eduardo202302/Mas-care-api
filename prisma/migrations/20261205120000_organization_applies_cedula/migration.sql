-- Configuración de la compañía: "Aplica cédula". Con true (valor por defecto, el comportamiento
-- actual) los pacientes de 18 años o más requieren cédula; con false no es obligatoria.
ALTER TABLE "organization" ADD COLUMN "applies_cedula" BOOLEAN NOT NULL DEFAULT true;
