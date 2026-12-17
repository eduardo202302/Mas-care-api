-- Tipo de entrega elegido en el seguimiento (cliente | mensajero): viaja a los estados siguientes de la reposición.
ALTER TABLE "cycle_status_events" ADD COLUMN "delivery_type" TEXT;
ALTER TABLE "cycle_status_events_h" ADD COLUMN "delivery_type" TEXT;
