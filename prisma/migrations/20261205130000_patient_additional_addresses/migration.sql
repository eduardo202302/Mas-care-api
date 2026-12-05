-- Un paciente puede tener varias direcciones: "address_details" es la principal y
-- "additional_addresses" guarda las demás (lista de objetos con la misma forma).
ALTER TABLE "patients" ADD COLUMN "additional_addresses" JSONB NOT NULL DEFAULT '[]';
