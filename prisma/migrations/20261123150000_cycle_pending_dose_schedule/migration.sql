-- Cambio de programación de dosis pedido desde una reposición: queda pendiente
-- en la reposición y se aplica al tratamiento al marcarla como entregada.
ALTER TABLE "refill_cycles" ADD COLUMN "pending_dose_schedule" JSONB;
