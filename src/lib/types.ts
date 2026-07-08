// Role is now a free-form name resolved against the `roles` table (RBAC) —
// not a fixed union, since admins can create/rename roles at runtime.
export type Role = string;
export type OrderStatus = "PENDING" | "PAID" | "SHIPPING" | "COMPLETED" | "CANCELLED";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

export interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  brand: string;
  specs: string;
  categoryId: string;
  createdAt: string;
}

export interface OrderRow {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  discountAmount: number;
  couponCode: string | null;
  fullName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  vnpTxnRef: string | null;
  createdAt: string;
}

export interface OrderItemRow {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface ReviewRow {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface WishlistRow {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
}

export type CouponType = "PERCENT" | "FIXED";

export interface CouponRow {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderValue: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: number;
  createdAt: string;
}

export interface RoleRow {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface PermissionRow {
  id: string;
  key: string;
  description: string;
}
