import { randomUUID } from "crypto";
import { db } from "../db";
import type { ReviewRow } from "../types";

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
