import { randomUUID } from "crypto";
import { db } from "../db";
import type { RoleRow, PermissionRow } from "../types";

const BUILT_IN_ROLES = ["ADMIN", "USER"];

export function getAllPermissions(): PermissionRow[] {
  // node:sqlite returns null-prototype row objects, which React Server
  // Components refuse to pass to Client Components — spread into plain objects.
  const rows = db.prepare(`SELECT * FROM permissions ORDER BY key`).all() as unknown as PermissionRow[];
  return rows.map((r) => ({ ...r }));
}

export function getRoles(): (RoleRow & { permissions: string[]; userCount: number })[] {
  const roles = db.prepare(`SELECT * FROM roles ORDER BY name`).all() as unknown as RoleRow[];
  return roles.map((role) => ({
    ...role,
    permissions: getPermissionsForRole(role.name),
    userCount: (db.prepare(`SELECT COUNT(*) as n FROM users WHERE role = ?`).get(role.name) as { n: number }).n,
  }));
}

export function getRoleById(id: string): RoleRow | undefined {
  return db.prepare(`SELECT * FROM roles WHERE id = ?`).get(id) as RoleRow | undefined;
}

export function getRoleByName(name: string): RoleRow | undefined {
  return db.prepare(`SELECT * FROM roles WHERE name = ?`).get(name) as RoleRow | undefined;
}

export function createRole(input: { name: string; description?: string }): RoleRow {
  const id = randomUUID();
  db.prepare(`INSERT INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
    id,
    input.name.toUpperCase(),
    input.description ?? ""
  );
  return getRoleById(id)!;
}

export function deleteRole(id: string): { ok: true } | { ok: false; error: string } {
  const role = getRoleById(id);
  if (!role) return { ok: false, error: "Vai trò không tồn tại" };
  if (BUILT_IN_ROLES.includes(role.name)) {
    return { ok: false, error: "Không thể xóa vai trò mặc định của hệ thống" };
  }
  const userCount = (db.prepare(`SELECT COUNT(*) as n FROM users WHERE role = ?`).get(role.name) as { n: number }).n;
  if (userCount > 0) {
    return { ok: false, error: `Còn ${userCount} người dùng đang có vai trò này` };
  }
  db.prepare(`DELETE FROM roles WHERE id = ?`).run(id);
  return { ok: true };
}

export function setRolePermissions(roleId: string, permissionIds: string[]): void {
  db.prepare(`DELETE FROM role_permissions WHERE roleId = ?`).run(roleId);
  for (const permissionId of permissionIds) {
    db.prepare(`INSERT INTO role_permissions (roleId, permissionId) VALUES (?, ?)`).run(roleId, permissionId);
  }
}

export function getPermissionsForRole(roleName: string): string[] {
  const rows = db
    .prepare(
      `SELECT p.key FROM permissions p
       JOIN role_permissions rp ON rp.permissionId = p.id
       JOIN roles r ON r.id = rp.roleId
       WHERE r.name = ?`
    )
    .all(roleName) as { key: string }[];
  return rows.map((r) => r.key);
}
