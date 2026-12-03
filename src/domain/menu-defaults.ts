
export type MenuSeed = {
  key: string;
  label: string;
  path: string | null;
  icon: string;
  order: number;
  permission: string | null;
  parentKey: string | null;
};

// Catálogo del menú que deja el seed (solo estas pantallas). Después se gestiona desde la API (/api/v1/menu).
export const menuSeeds: readonly MenuSeed[] = [
  { key: 'inicio', label: 'Panel del Día', path: '/inicio', icon: 'activity', order: 10, permission: null, parentKey: null },
  { key: 'tablero', label: 'Tablero', path: '/tablero', icon: 'kanban', order: 20, permission: null, parentKey: null },
  { key: 'registro_cliente', label: 'Nuevo Registro', path: '/registro-cliente', icon: 'user-plus', order: 30, permission: 'treatments:write', parentKey: null },
  { key: 'tratamientos', label: 'Tratamientos', path: '/tratamientos', icon: 'clipboard-list', order: 40, permission: 'treatments:read', parentKey: null },
  { key: 'pacientes', label: 'Pacientes', path: '/pacientes', icon: 'users', order: 50, permission: null, parentKey: null },
  { key: 'medicamentos', label: 'Medicamentos', path: '/medicamentos', icon: 'pill', order: 60, permission: null, parentKey: null },
  { key: 'avisos', label: 'Avisos', path: '/avisos', icon: 'send', order: 80, permission: 'outbox:view', parentKey: null },
  { key: 'tareas', label: 'Tareas', path: '/tareas', icon: 'list-checks', order: 90, permission: 'tasks:read', parentKey: null },
  { key: 'medicos', label: 'Médicos', path: '/medicos', icon: 'stethoscope', order: 100, permission: 'doctors:read', parentKey: null },
  { key: 'especialidades', label: 'Especialidades', path: '/especialidades', icon: 'award', order: 110, permission: 'specialties:read', parentKey: null },
  { key: 'centros_medicos', label: 'Centros Médicos', path: '/centros-medicos', icon: 'hospital', order: 120, permission: 'medical-centers:read', parentKey: null },
  { key: 'condiciones_salud', label: 'Condiciones de Salud', path: '/condiciones-salud', icon: 'heart-pulse', order: 130, permission: 'health-conditions:read', parentKey: null },
  { key: 'ajustes', label: 'Ajustes', path: null, icon: 'settings-2', order: 140, permission: null, parentKey: null },
  { key: 'companias', label: 'Compañías', path: '/companias', icon: 'building-2', order: 30, permission: 'companies:write', parentKey: 'ajustes' },
  { key: 'sucursales', label: 'Sucursales', path: '/ajustes/sucursales', icon: 'store', order: 61, permission: null, parentKey: 'ajustes' },
  { key: 'usuarios', label: 'Usuarios', path: '/ajustes/usuarios', icon: 'user-round', order: 62, permission: null, parentKey: 'ajustes' },
  { key: 'plantillas', label: 'Plantillas', path: '/ajustes/plantillas', icon: 'message-square-text', order: 63, permission: 'templates:read', parentKey: 'ajustes' },
  { key: 'umbrales', label: 'Parámetros de Tiempo', path: '/ajustes/umbrales', icon: 'sliders-horizontal', order: 64, permission: 'settings:read', parentKey: 'ajustes' },
  { key: 'roles', label: 'Roles', path: '/ajustes/roles', icon: 'shield-check', order: 65, permission: 'roles:read', parentKey: 'ajustes' },
  { key: 'menu', label: 'Menú', path: '/ajustes/menu', icon: 'list-tree', order: 66, permission: 'menu:write', parentKey: 'ajustes' },
];

export const menuItemId = (key: string) => `menu_${key}`;

export type PermissionFlags = { canView: boolean; canCreate: boolean; canEdit: boolean; canDelete: boolean };
