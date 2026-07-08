export const PERMISSIONS = {
  ADMIN_DASHBOARD: "admin.dashboard",
  PRODUCTS_MANAGE: "products.manage",
  CATEGORIES_MANAGE: "categories.manage",
  ORDERS_MANAGE: "orders.manage",
  COUPONS_MANAGE: "coupons.manage",
  ROLES_MANAGE: "roles.manage",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

interface SessionLike {
  user?: {
    permissions?: string[];
  } | null;
}

export function can(session: SessionLike | null | undefined, permission: PermissionKey): boolean {
  return session?.user?.permissions?.includes(permission) ?? false;
}
