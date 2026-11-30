-- Dos permisos nuevos que se eligen en la pestaña Permisos del rol. Los roles existentes los conservan
-- para no cambiar lo que ya veían y editaban; se pueden quitar desde Roles.
UPDATE "roles"
SET "permissions" = ARRAY(
  SELECT DISTINCT unnest("permissions" || ARRAY['cycles:view-all', 'treatments:change-responsible'])
)
WHERE NOT ("permissions" @> ARRAY['cycles:view-all', 'treatments:change-responsible']);
