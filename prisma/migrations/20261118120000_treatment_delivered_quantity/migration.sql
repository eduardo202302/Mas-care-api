-- Cantidad entregada al paciente, registrada en el tratamiento.
ALTER TABLE "treatments" ADD COLUMN "delivered_quantity" DECIMAL(10,2);
