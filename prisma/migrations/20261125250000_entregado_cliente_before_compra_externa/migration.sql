-- «Entregado Cliente» pasa a ir justo después de «Retiro Cliente», antes de «Compra Externa».
-- Intercambia las posiciones de las dos etapas de cada pipeline; si ya están en ese orden, no cambia nada.
WITH pairs AS (
  SELECT ce."id" AS ce_id, ec."id" AS ec_id, ce."position" AS ce_pos, ec."position" AS ec_pos
  FROM "pipeline_stages" ce
  JOIN "pipeline_stages" ec ON ec."pipeline_id" = ce."pipeline_id"
  WHERE ce."name" = 'Compra Externa' AND ce."system_status" = 'prepared'
    AND ec."name" = 'Entregado Cliente' AND ec."system_status" = 'closed'
    AND ce."position" < ec."position"
), moved_compra AS (
  UPDATE "pipeline_stages" SET "position" = pairs.ec_pos
  FROM pairs WHERE "pipeline_stages"."id" = pairs.ce_id
  RETURNING 1
)
UPDATE "pipeline_stages" SET "position" = pairs.ce_pos
FROM pairs WHERE "pipeline_stages"."id" = pairs.ec_id;
