-- Permiso nuevo «Ver todas las alertas»: sin él solo se ven las alertas propias (creadas por el usuario o asignadas a él).
-- Los roles que ya veían todas las reposiciones lo conservan para no cambiar lo que veían; se puede quitar desde Roles.
UPDATE "roles"
SET "permissions" = ARRAY(
  SELECT DISTINCT unnest("permissions" || ARRAY['alerts:view-all'])
)
WHERE "permissions" @> ARRAY['cycles:view-all']
  AND NOT ("permissions" @> ARRAY['alerts:view-all']);
