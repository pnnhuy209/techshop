import { randomUUID } from "crypto";
import { db } from "./db";
import type {
  UserRow,
  CategoryRow,
  ProductRow,
  OrderRow,
  OrderItemRow,
  ReviewRow,
  WishlistRow,
  CouponRow,
  CouponType,
  Role,
  OrderStatus,
} from "./types";

// ---------- Users ----------
export function createUser(input: { name: string; email: string; password: string; role?: Role }): UserRow {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.name, input.email, input.password, input.role ?? "USER");
  return getUserById(id)!;
}

export function getUserByEmail(email: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as UserRow | undefined;
}

export function getUserById(id: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as UserRow | undefined;
}

// ---------- Categories ----------
export function getCategories(): CategoryRow[] {
  return db.prepare(`SELECT * FROM categories ORDER BY name`).all() as unknown as CategoryRow[];
}

export function getCategoryBySlug(slug: string): CategoryRow | undefined {
  return db.prepare(`SELECT * FROM categories WHERE slug = ?`).get(slug) as CategoryRow | undefined;
}

export function createCategory(input: { name: string; slug: string }): CategoryRow {
  const id = randomUUID();
  db.prepare(`INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)`).run(id, input.name, input.slug);
  return { id, ...input };
}

// ---------- Products ----------
export interface ProductFilter {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  minRating?: number;
  sort?: "price_asc" | "price_desc" | "newest";
}

export function getProducts(filter: ProductFilter = {}): (ProductRow & { categoryName: string; categorySlug: string; avgRating: number; reviewCount: number })[] {
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filter.categorySlug) {
    clauses.push("c.slug = ?");
    params.push(filter.categorySlug);
  }
  if (filter.search) {
    clauses.push("(p.name LIKE ? OR p.brand LIKE ?)");
    params.push(`%${filter.search}%`, `%${filter.search}%`);
  }
  if (filter.minPrice !== undefined) {
    clauses.push("p.price >= ?");
    params.push(filter.minPrice);
  }
  if (filter.maxPrice !== undefined) {
    clauses.push("p.price <= ?");
    params.push(filter.maxPrice);
  }
  if (filter.brand) {
    clauses.push("p.brand = ?");
    params.push(filter.brand);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const having = filter.minRating !== undefined ? "HAVING avgRating >= ?" : "";
  if (filter.minRating !== undefined) params.push(filter.minRating);

  let orderBy = "p.createdAt DESC";
  if (filter.sort === "price_asc") orderBy = "p.price ASC";
  if (filter.sort === "price_desc") orderBy = "p.price DESC";

  const sql = `
    SELECT p.*, c.name as categoryName, c.slug as categorySlug,
      COALESCE(AVG(r.rating), 0) as avgRating,
      COUNT(r.id) as reviewCount
    FROM products p
    JOIN categories c ON c.id = p.categoryId
    LEFT JOIN reviews r ON r.productId = p.id
    ${where}
    GROUP BY p.id
    ${having}
    ORDER BY ${orderBy}
  `;
  return db.prepare(sql).all(...params) as any;
}

export function getBrands(categorySlug?: string): string[] {
  if (categorySlug) {
    const rows = db
      .prepare(
        `SELECT DISTINCT p.brand FROM products p JOIN categories c ON c.id = p.categoryId
         WHERE c.slug = ? ORDER BY p.brand`
      )
      .all(categorySlug) as { brand: string }[];
    return rows.map((r) => r.brand);
  }
  const rows = db.prepare(`SELECT DISTINCT brand FROM products ORDER BY brand`).all() as { brand: string }[];
  return rows.map((r) => r.brand);
}

export function getRelatedProducts(
  categoryId: string,
  excludeProductId: string,
  limit = 4
): (ProductRow & { categoryName: string; categorySlug: string; avgRating: number; reviewCount: number })[] {
  const sql = `
    SELECT p.*, c.name as categoryName, c.slug as categorySlug,
      COALESCE(AVG(r.rating), 0) as avgRating,
      COUNT(r.id) as reviewCount
    FROM products p
    JOIN categories c ON c.id = p.categoryId
    LEFT JOIN reviews r ON r.productId = p.id
    WHERE p.categoryId = ? AND p.id != ?
    GROUP BY p.id
    ORDER BY RANDOM()
    LIMIT ?
  `;
  return db.prepare(sql).all(categoryId, excludeProductId, limit) as any;
}

export function getProductBySlug(slug: string): (ProductRow & { categoryName: string; categorySlug: string }) | undefined {
  return db
    .prepare(
      `SELECT p.*, c.name as categoryName, c.slug as categorySlug FROM products p
       JOIN categories c ON c.id = p.categoryId WHERE p.slug = ?`
    )
    .get(slug) as any;
}

export function getProductById(id: string): ProductRow | undefined {
  return db.prepare(`SELECT * FROM products WHERE id = ?`).get(id) as ProductRow | undefined;
}

export function createProduct(input: Omit<ProductRow, "id" | "createdAt">): ProductRow {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO products (id, name, slug, description, price, imageUrl, stock, brand, specs, categoryId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.name,
    input.slug,
    input.description,
    input.price,
    input.imageUrl,
    input.stock,
    input.brand,
    input.specs,
    input.categoryId
  );
  return getProductById(id)!;
}

export function updateProduct(id: string, input: Partial<Omit<ProductRow, "id" | "createdAt">>): void {
  const fields = Object.keys(input);
  if (!fields.length) return;
  const set = fields.map((f) => `${f} = ?`).join(", ");
  const values = fields.map((f) => (input as any)[f]);
  db.prepare(`UPDATE products SET ${set} WHERE id = ?`).run(...values, id);
}

export function deleteProduct(id: string): void {
  db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
}

export function decrementStock(productId: string, qty: number): void {
  db.prepare(`UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?`).run(qty, productId);
}

// ---------- Orders ----------
export function createOrder(input: {
  userId: string;
  total: number;
  discountAmount?: number;
  couponCode?: string | null;
  fullName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  items: { productId: string; quantity: number; price: number }[];
}): OrderRow {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO orders (id, userId, total, discountAmount, couponCode, fullName, phone, address, paymentMethod)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.userId,
    input.total,
    input.discountAmount ?? 0,
    input.couponCode ?? null,
    input.fullName,
    input.phone,
    input.address,
    input.paymentMethod
  );

  for (const item of input.items) {
    db.prepare(
      `INSERT INTO order_items (id, orderId, productId, quantity, price) VALUES (?, ?, ?, ?, ?)`
    ).run(randomUUID(), id, item.productId, item.quantity, item.price);
    decrementStock(item.productId, item.quantity);
  }

  if (input.couponCode) {
    db.prepare(`UPDATE coupons SET usedCount = usedCount + 1 WHERE code = ?`).run(input.couponCode);
  }

  return getOrderById(id)!;
}

export function getOrderById(id: string): OrderRow | undefined {
  return db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as OrderRow | undefined;
}

export function getOrderByVnpTxnRef(ref: string): OrderRow | undefined {
  return db.prepare(`SELECT * FROM orders WHERE vnpTxnRef = ?`).get(ref) as OrderRow | undefined;
}

export function setOrderVnpTxnRef(orderId: string, ref: string): void {
  db.prepare(`UPDATE orders SET vnpTxnRef = ? WHERE id = ?`).run(ref, orderId);
}

export function getOrderItems(orderId: string): (OrderItemRow & { productName: string; productImage: string })[] {
  return db
    .prepare(
      `SELECT oi.*, p.name as productName, p.imageUrl as productImage
       FROM order_items oi JOIN products p ON p.id = oi.productId
       WHERE oi.orderId = ?`
    )
    .all(orderId) as any;
}

export function getOrdersByUser(userId: string): OrderRow[] {
  return db.prepare(`SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC`).all(userId) as unknown as OrderRow[];
}

export function getAllOrders(): (OrderRow & { userName: string; userEmail: string })[] {
  return db
    .prepare(
      `SELECT o.*, u.name as userName, u.email as userEmail FROM orders o
       JOIN users u ON u.id = o.userId ORDER BY o.createdAt DESC`
    )
    .all() as any;
}

export function updateOrderStatus(id: string, status: OrderStatus): void {
  db.prepare(`UPDATE orders SET status = ? WHERE id = ?`).run(status, id);
}

// ---------- Reviews ----------
export function createReview(input: { userId: string; productId: string; rating: number; comment: string }) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO reviews (id, userId, productId, rating, comment) VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.userId, input.productId, input.rating, input.comment);
  return id;
}

export function getReviewsByProduct(productId: string): (ReviewRow & { userName: string })[] {
  return db
    .prepare(
      `SELECT r.*, u.name as userName FROM reviews r JOIN users u ON u.id = r.userId
       WHERE r.productId = ? ORDER BY r.createdAt DESC`
    )
    .all(productId) as any;
}

export function hasUserPurchasedProduct(userId: string, productId: string): boolean {
  const row = db
    .prepare(
      `SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.orderId
       WHERE o.userId = ? AND oi.productId = ? LIMIT 1`
    )
    .get(userId, productId);
  return !!row;
}

// ---------- Wishlist ----------
export function addToWishlist(userId: string, productId: string): void {
  db.prepare(
    `INSERT OR IGNORE INTO wishlists (id, userId, productId) VALUES (?, ?, ?)`
  ).run(randomUUID(), userId, productId);
}

export function removeFromWishlist(userId: string, productId: string): void {
  db.prepare(`DELETE FROM wishlists WHERE userId = ? AND productId = ?`).run(userId, productId);
}

export function isInWishlist(userId: string, productId: string): boolean {
  const row = db.prepare(`SELECT 1 FROM wishlists WHERE userId = ? AND productId = ?`).get(userId, productId);
  return !!row;
}

export function getWishlistProductIds(userId: string): string[] {
  const rows = db.prepare(`SELECT productId FROM wishlists WHERE userId = ?`).all(userId) as { productId: string }[];
  return rows.map((r) => r.productId);
}

export function getWishlistByUser(
  userId: string
): (ProductRow & { categoryName: string; categorySlug: string; avgRating: number; reviewCount: number })[] {
  const sql = `
    SELECT p.*, c.name as categoryName, c.slug as categorySlug,
      COALESCE(AVG(r.rating), 0) as avgRating,
      COUNT(r.id) as reviewCount
    FROM wishlists w
    JOIN products p ON p.id = w.productId
    JOIN categories c ON c.id = p.categoryId
    LEFT JOIN reviews r ON r.productId = p.id
    WHERE w.userId = ?
    GROUP BY p.id
    ORDER BY w.createdAt DESC
  `;
  return db.prepare(sql).all(userId) as any;
}

// ---------- Coupons ----------
export function createCoupon(input: {
  code: string;
  type: CouponType;
  value: number;
  minOrderValue?: number;
  maxUses?: number | null;
  expiresAt?: string | null;
}): CouponRow {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO coupons (id, code, type, value, minOrderValue, maxUses, expiresAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.code.toUpperCase(),
    input.type,
    input.value,
    input.minOrderValue ?? 0,
    input.maxUses ?? null,
    input.expiresAt ?? null
  );
  return getCouponByCode(input.code)!;
}

export function getCouponByCode(code: string): CouponRow | undefined {
  return db.prepare(`SELECT * FROM coupons WHERE code = ?`).get(code.toUpperCase()) as CouponRow | undefined;
}

export function getAllCoupons(): CouponRow[] {
  return db.prepare(`SELECT * FROM coupons ORDER BY createdAt DESC`).all() as unknown as CouponRow[];
}

export function deleteCoupon(id: string): void {
  db.prepare(`DELETE FROM coupons WHERE id = ?`).run(id);
}

export function validateCoupon(
  code: string,
  orderTotal: number
): { valid: true; discountAmount: number; coupon: CouponRow } | { valid: false; error: string } {
  const coupon = getCouponByCode(code);
  if (!coupon) return { valid: false, error: "Mã giảm giá không tồn tại" };
  if (!coupon.active) return { valid: false, error: "Mã giảm giá đã ngừng hoạt động" };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, error: "Mã giảm giá đã hết hạn" };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, error: "Mã giảm giá đã hết lượt sử dụng" };
  }
  if (orderTotal < coupon.minOrderValue) {
    return { valid: false, error: `Đơn hàng tối thiểu ${coupon.minOrderValue.toLocaleString("vi-VN")}₫ để áp dụng mã này` };
  }
  const discountAmount =
    coupon.type === "PERCENT" ? Math.round((orderTotal * coupon.value) / 100) : Math.min(coupon.value, orderTotal);
  return { valid: true, discountAmount, coupon };
}
