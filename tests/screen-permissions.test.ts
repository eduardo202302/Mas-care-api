import { describe, expect, it } from 'vitest';
import { menuSeeds, menuItemId } from '../src/domain/menu-defaults.js';
import type { MenuRow } from '../src/domain/menu-tree.js';
import { isAction } from '../src/domain/permissions.js';
import { derivePermissions, hasViewableScreen, screenActions } from '../src/domain/screen-permissions.js';
import { roleCreate, rolePatch } from '../src/schemas/role.js';

const catalog: MenuRow[] = menuSeeds.map((seed) => ({
  id: menuItemId(seed.key), key: seed.key, label: seed.label, path: seed.path, icon: seed.icon,
  order: seed.order, permission: seed.permission, parentId: seed.parentKey ? menuItemId(seed.parentKey) : null, isActive: true,
}));
const view = { canView: true, canCreate: false, canEdit: false, canDelete: false };
const full = { canView: true, canCreate: true, canEdit: true, canDelete: true };

describe('derivePermissions', () => {
  it('view only grants read actions and the screen gate', () => {
    const permissions = derivePermissions([{ menuItemId: menuItemId('medicos'), ...view }], catalog);
    expect(permissions).toContain('doctors:read');
    expect(permissions).not.toContain('doctors:write');
  });

  it('create/edit/delete grants write actions', () => {
    expect(derivePermissions([{ menuItemId: menuItemId('medicos'), ...full }], catalog)).toContain('doctors:write');
  });

  it('keeps the menu gate so a granted screen stays visible', () => {
    for (const seed of menuSeeds) {
      if (!seed.permission || !isAction(seed.permission)) continue;
      expect(derivePermissions([{ menuItemId: menuItemId(seed.key), ...view }], catalog)).toContain(seed.permission);
    }
  });

  it('falls back to the permission column for screens without a mapping', () => {
    const custom: MenuRow[] = [{ id: 'x', key: 'custom', label: 'C', path: '/c', icon: 'x', order: 1, permission: 'templates:read', parentId: null, isActive: true }];
    expect(derivePermissions([{ menuItemId: 'x', ...view }], custom)).toEqual(['templates:read']);
    expect(derivePermissions([{ menuItemId: 'x', ...full }], custom).sort()).toEqual(['templates:read', 'templates:write']);
    expect(derivePermissions([{ menuItemId: 'ghost', ...full }], custom)).toEqual([]);
  });

  it('maps only known menu keys', () => {
    const keys = new Set(menuSeeds.map((seed) => seed.key));
    for (const key of Object.keys(screenActions)) expect(keys.has(key)).toBe(true);
  });
});

describe('hasViewableScreen', () => {
  it('needs a real screen with view, not only a group', () => {
    expect(hasViewableScreen([], catalog)).toBe(false);
    expect(hasViewableScreen([{ menuItemId: menuItemId('ajustes'), ...view }], catalog)).toBe(false);
    expect(hasViewableScreen([{ menuItemId: menuItemId('inicio'), canView: false, canCreate: false, canEdit: false, canDelete: false }], catalog)).toBe(false);
    expect(hasViewableScreen([{ menuItemId: menuItemId('inicio'), ...view }], catalog)).toBe(true);
  });
});

describe('role schemas', () => {
  it('require at least one screen and drop permissions from the input', () => {
    const item = { menuItemId: 'menu_inicio' };
    expect(roleCreate.safeParse({ name: 'Caja', items: [item] }).success).toBe(true);
    expect(roleCreate.safeParse({ name: 'Caja' }).success).toBe(false);
    expect(roleCreate.safeParse({ name: 'Caja', items: [] }).success).toBe(false);
    expect(roleCreate.safeParse({ name: 'Caja', items: [item], permissions: ['patients:read'] }).success).toBe(false);
    expect(rolePatch.safeParse({ items: [] }).success).toBe(false);
    expect(rolePatch.safeParse({ isActive: false }).success).toBe(true);
  });
});
