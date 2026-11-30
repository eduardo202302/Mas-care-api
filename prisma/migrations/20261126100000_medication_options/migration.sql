-- Un medicamento puede tener varias presentaciones, unidades de dosis y unidades por envase.
-- Las columnas presentation / dose_unit / units_per_package conservan la primera de cada lista.
ALTER TABLE "medications"
  ADD COLUMN IF NOT EXISTS "presentations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "dose_units" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "units_per_package_options" DECIMAL(8,2)[] NOT NULL DEFAULT ARRAY[]::DECIMAL(8,2)[];

UPDATE "medications"
SET "presentations" = ARRAY["presentation"]
WHERE cardinality("presentations") = 0 AND "presentation" IS NOT NULL AND "presentation" <> '';

UPDATE "medications"
SET "dose_units" = ARRAY["dose_unit"]
WHERE cardinality("dose_units") = 0 AND "dose_unit" IS NOT NULL AND "dose_unit" <> '';

UPDATE "medications"
SET "units_per_package_options" = ARRAY["units_per_package"]
WHERE cardinality("units_per_package_options") = 0 AND "units_per_package" IS NOT NULL;

-- El tratamiento guarda la opción elegida; los existentes toman la del medicamento.
ALTER TABLE "treatments"
  ADD COLUMN IF NOT EXISTS "presentation" TEXT,
  ADD COLUMN IF NOT EXISTS "dose_unit" TEXT,
  ADD COLUMN IF NOT EXISTS "units_per_package" DECIMAL(8,2);

UPDATE "treatments" t
SET "presentation" = m."presentation",
    "dose_unit" = m."dose_unit",
    "units_per_package" = m."units_per_package"
FROM "medications" m
WHERE m."id" = t."medication_id"
  AND m."organization_id" = t."organization_id"
  AND t."presentation" IS NULL AND t."dose_unit" IS NULL AND t."units_per_package" IS NULL;
