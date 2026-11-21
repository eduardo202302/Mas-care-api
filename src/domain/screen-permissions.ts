import { isAction, type Action } from './permissions.js';
import type { Grant, MenuRow } from './menu-tree.js';

// A role is defined only by the screens it can open. The API actions the role holds
// (`Role.permissions`, read by every `puede(...)` check) are derived from those screens:
// - canView                       -> `view` actions (plus the screen's own `permission` gate)
// - canCreate / canEdit / canDelete -> `write` actions
// Screens are matched by menu key. A screen that is not listed here (created later from
// the Menu screen) falls back to its `permission` column: `x:read` gives view, and the
// matching `x:write` (when it exists) gives write.
type ScreenActions = { view: readonly Action[]; write: readonly Action[] };

export const screenActions: Readonly<Record<string, ScreenActions>> = {
  inicio: { view: ['dashboard:read', 'treatments:read', 'patients:read'], write: ['treatments:write', 'export:csv'] },
  tablero: { view: ['treatments:read', 'patients:read'], write: ['treatments:write', 'cycle:move', 'cycle:edit-date', 'stock:mark', 'incident:create'] },
  incidencias: { view: ['treatments:read'], write: ['incident:create', 'incident:move', 'incident:resolve'] },
  avisos: { view: ['outbox:view'], write: ['outbox:retry', 'inbound:assign'] },
  tareas: { view: ['tasks:read', 'treatments:read'], write: ['tasks:write', 'treatments:write'] },
  pacientes: {
    view: ['patients:read', 'doctors:read', 'tasks:read', 'treatments:read', 'outbox:view'],
    write: ['patients:write', 'patients:archive', 'patient:transfer', 'treatments:write', 'treatments:manage', 'incident:create', 'tasks:write', 'imports:write', 'export:csv'],
  },
  tratamientos: {
    view: ['treatments:read', 'patients:read', 'doctors:read', 'templates:read', 'tasks:read'],
    write: ['treatments:write', 'treatments:manage', 'dose:log', 'dose:correct', 'inventory:purchase', 'inventory:adjust', 'inventory:settings:write', 'export:csv'],
  },
  medicamentos: { view: ['medications:read', 'patients:read', 'treatments:read'], write: ['medications:write'] },
  sucursales: { view: ['branches:read'], write: ['branches:write'] },
  usuarios: { view: ['roles:read', 'branches:read', 'patients:read'], write: ['users:write'] },
  plantillas: { view: ['templates:read'], write: ['templates:write', 'automation:manage'] },
  umbrales: { view: ['settings:read'], write: ['settings:write', 'automation:manage'] },
  roles: { view: ['roles:read'], write: ['roles:write'] },
  existencias: { view: ['branches:read', 'stock:mark'], write: ['stock:mark'] },
  etapas: { view: ['settings:read'], write: ['settings:write'] },
  propiedades: { view: ['settings:read'], write: ['settings:write'] },
  medicos: { view: ['doctors:read', 'specialties:read', 'medical-centers:read'], write: ['doctors:write'] },
  especialidades: { view: ['specialties:read'], write: ['specialties:write'] },
  centros_medicos: { view: ['medical-centers:read'], write: ['medical-centers:write'] },
  condiciones_salud: { view: ['health-conditions:read'], write: ['health-conditions:write'] },
};

function fallbackActions(permission: string | null): ScreenActions {
  if (!permission) return { view: [], write: [] };
  const write = permission.endsWith(':read') ? `${permission.slice(0, -':read'.length)}:write` : null;
  return { view: [permission].filter(isAction), write: write && isAction(write) ? [write] : [] };
}

/** API actions a role gets from the screens it was granted. Unknown screens grant nothing. */
export function derivePermissions(grants: readonly Grant[], catalog: readonly MenuRow[]): Action[] {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const result = new Set<Action>();
  for (const grant of grants) {
    const item = byId.get(grant.menuItemId);
    if (!item) continue;
    const mapped = screenActions[item.key] ?? fallbackActions(item.permission);
    const canWrite = grant.canCreate || grant.canEdit || grant.canDelete;
    if (grant.canView || canWrite) {
      for (const action of mapped.view) result.add(action);
      // The screen only shows up when its own gate is held, so granting the screen grants the gate.
      if (item.permission && isAction(item.permission)) result.add(item.permission);
    }
    if (canWrite) for (const action of mapped.write) result.add(action);
  }
  return [...result];
}

/** A role needs at least one real screen (not just a group header) it can view. */
export const hasViewableScreen = (grants: readonly Grant[], catalog: readonly MenuRow[]): boolean => {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  return grants.some((grant) => grant.canView && byId.get(grant.menuItemId)?.path != null);
};
