-- Las compras externas no guardaban la cantidad entregada del tratamiento: se completa con la última compra externa.
DO $$
DECLARE
  org RECORD;
BEGIN
  FOR org IN SELECT "id" FROM "organization" LOOP
    PERFORM set_config('app.organization_id', org."id", true);
    UPDATE "treatments" t
    SET "delivered_quantity" = ep."quantity"
    FROM (
      SELECT DISTINCT ON ("treatment_id") "treatment_id", "quantity"
      FROM "external_purchases"
      ORDER BY "treatment_id", "purchased_on" DESC, "created_at" DESC
    ) ep
    WHERE t."id" = ep."treatment_id"
      AND t."organization_id" = org."id"
      AND t."delivered_quantity" IS NULL;
  END LOOP;
END $$;
