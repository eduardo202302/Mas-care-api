-- "Entregado" pasa a ir antes de "Compra Externa" en el orden de etapas del tablero.
-- Intercambia las posiciones de las dos etapas de cada pipeline; si ya están en ese orden, no cambia nada.
-- Sentencia por conjuntos (sin bucle por organización): une siempre por pipeline_id.
WITH pairs AS (
  SELECT ce."id" AS ce_id, en."id" AS en_id, ce."position" AS ce_pos, en."position" AS en_pos
  FROM "pipeline_stages" ce
  JOIN "pipeline_stages" en ON en."pipeline_id" = ce."pipeline_id"
  WHERE ce."name" = 'Compra Externa' AND ce."system_status" = 'prepared'
    AND en."name" = 'Entregado' AND en."system_status" = 'closed'
    AND ce."position" < en."position"
), moved_compra AS (
  UPDATE "pipeline_stages" SET "position" = pairs.en_pos
  FROM pairs WHERE "pipeline_stages"."id" = pairs.ce_id
  RETURNING 1
)
UPDATE "pipeline_stages" SET "position" = pairs.ce_pos
FROM pairs WHERE "pipeline_stages"."id" = pairs.en_id;
