import { randomUUID } from "crypto";
import { db } from "../db";
import type { OrderRow, OrderItemRow, OrderStatus } from "../types";
import { decrementStock } from "./products";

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
