-- Módulo «Nuevo Registro»: entrada de menú y acceso para los roles que ya ven Tratamientos.
INSERT INTO "menu_items" ("id","key","label","path","icon","order","permission","parent_id","updated_at") VALUES
  ('menu_registro_cliente','registro_cliente','Nuevo Registro','/registro-cliente','user-plus',46,'treatments:write',NULL,CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "role_menu_items" ("organization_id","role_id","menu_item_id","can_view","can_create","can_edit","can_delete")
SELECT "organization_id","role_id",'menu_registro_cliente',"can_view","can_create","can_edit","can_delete"
FROM "role_menu_items"
WHERE "menu_item_id" = 'menu_tratamientos'
ON CONFLICT DO NOTHING;
