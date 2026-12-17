-- Rol «Mensajero» para cada organización, para poder asignarlo a los usuarios que reciben y entregan pedidos. Idempotente.
DO $$
DECLARE
  org RECORD;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    INSERT INTO "roles" ("id", "organization_id", "key", "name", "description", "permissions", "all_branches", "is_system", "is_active", "created_at", "updated_at")
    SELECT gen_random_uuid()::text, org."id", 'mensajero', 'Mensajero', 'Recibe los pedidos preparados y los entrega a los pacientes.', ARRAY[]::text[], false, false, true, NOW(), NOW()
    WHERE NOT EXISTS (
      SELECT 1 FROM "roles" r
      WHERE r."organization_id" = org."id" AND (r."key" = 'mensajero' OR lower(r."name") = 'mensajero')
    );
  END LOOP;
END $$;
