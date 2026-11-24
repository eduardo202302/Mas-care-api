-- La cantidad entregada pasa de ser un número de cajas a un número de unidades
-- del medicamento (por ejemplo 5 cápsulas de una caja de 30). Los valores
-- existentes eran cajas, así que se convierten a unidades.
--
-- NO es idempotente: ejecutarla dos veces multiplicaría los valores otra vez.
UPDATE "treatments"
SET "delivered_quantity" = "delivered_quantity" * "quantity_per_cycle"
WHERE "delivered_quantity" IS NOT NULL;
