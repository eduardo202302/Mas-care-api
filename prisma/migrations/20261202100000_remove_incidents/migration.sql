-- Elimina por completo el módulo de incidencias: tablas, tipos, menú, permisos y los datos
-- que solo existían por ellas (regla de automatización "cycle_no_response", job de alertas
-- de inventario y actividades de tipo incident / low_inventory_alert).

-- 1. Tablas (las políticas RLS, índices y llaves foráneas se van con ellas).
DROP TABLE "incidents_h";
DROP TABLE "incidents" CASCADE;

-- 2. Tipos enum que solo usaba "incidents" / "incidents_h".
DROP TYPE "IncidentType";
DROP TYPE "IncidentStatus";

-- 3. ActivityType pierde los valores 'incident' y 'low_inventory_alert'. Postgres no permite
--    quitar valores de un enum: se borran las actividades que los usan y se recrea el tipo.
--    Lo usan "activities" y "activities_h".
DELETE FROM "activities" WHERE "type" IN ('incident', 'low_inventory_alert');
DELETE FROM "activities_h" WHERE "type" IN ('incident', 'low_inventory_alert');

ALTER TYPE "ActivityType" RENAME TO "ActivityType_old";
CREATE TYPE "ActivityType" AS ENUM (
  'note', 'call', 'patient_created', 'patient_updated', 'patient_archived', 'patient_restored',
  'consent_recorded', 'treatment_created', 'treatment_updated', 'treatment_paused',
  'treatment_finished', 'treatment_resumed', 'coverage_adjusted', 'prescription_renewed',
  'delivery', 'notice', 'task', 'cycle_moved', 'transfer', 'automation', 'email', 'meeting',
  'dose_taken', 'dose_skipped', 'dose_rescheduled', 'dose_corrected', 'external_purchase_recorded',
  'inventory_adjusted'
);
ALTER TABLE "activities" ALTER COLUMN "type" TYPE "ActivityType" USING "type"::text::"ActivityType";
ALTER TABLE "activities_h" ALTER COLUMN "type" TYPE "ActivityType" USING "type"::text::"ActivityType";
DROP TYPE "ActivityType_old";

-- 4. Menú: el ítem "incidencias" y sus permisos por rol (role_menu_items también cae en cascada).
DELETE FROM "role_menu_items" WHERE "menu_item_id" IN (SELECT "id" FROM "menu_items" WHERE "key" = 'incidencias');
DELETE FROM "menu_items" WHERE "key" = 'incidencias';

-- 5. Permisos de acción de los roles.
UPDATE "roles"
SET "permissions" = ARRAY(
  SELECT p FROM unnest("permissions") AS p
  WHERE p NOT IN ('incident:create', 'incident:move', 'incident:resolve')
)
WHERE "permissions" && ARRAY['incident:create', 'incident:move', 'incident:resolve'];

-- 6. Automatización: la regla "cycle_no_response" (creaba incidencias) deja de existir.
DELETE FROM "automation_runs" WHERE "rule_key" = 'cycle_no_response';
DELETE FROM "automation_rules" WHERE "key" = 'cycle_no_response';

-- 7. Contadores del job de alertas de inventario, eliminado.
DELETE FROM "job_runs" WHERE "job_name" = 'alertas-inventario';
