import { randomUUID } from "crypto";
import { db } from "../db";
import type { ProductRow } from "../types";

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
