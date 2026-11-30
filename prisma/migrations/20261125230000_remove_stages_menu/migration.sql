-- Las etapas del tablero son fijas: se elimina el módulo «Etapas del tablero» de Ajustes.
DELETE FROM "role_menu_items" WHERE "menu_item_id" = 'menu_etapas';
DELETE FROM "menu_items" WHERE "id" = 'menu_etapas' OR "key" = 'etapas';
