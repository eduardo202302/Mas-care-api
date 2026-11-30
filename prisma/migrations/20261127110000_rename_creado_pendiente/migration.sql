-- La etapa inicial del tablero de reposiciones pasa de "Creado" a "Pendiente".
UPDATE "pipeline_stages" SET "name" = 'Pendiente' WHERE "is_initial" = true AND "name" = 'Creado';
