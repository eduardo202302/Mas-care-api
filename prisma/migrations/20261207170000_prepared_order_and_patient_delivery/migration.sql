-- Orden de preparación: número del pedido dentro de su día y sucursal (empieza en 1 cada día).
ALTER TABLE "refill_cycles" ADD COLUMN "prepared_on" DATE, ADD COLUMN "prepared_order" INTEGER;
ALTER TABLE "refill_cycles_h" ADD COLUMN "prepared_on" DATE, ADD COLUMN "prepared_order" INTEGER;
CREATE INDEX "refill_cycles_prepared_order_idx"
  ON "refill_cycles"("organization_id", "branch_id", "prepared_on", "prepared_order");

-- Forma de pago y tipo de entrega habituales del paciente (cliente retira o mensajero).
ALTER TABLE "patients" ADD COLUMN "payment_method" TEXT, ADD COLUMN "delivery_type" TEXT;
