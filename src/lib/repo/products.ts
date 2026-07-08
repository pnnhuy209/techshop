import { randomUUID } from "crypto";
import { db } from "../db";
import type { ProductRow } from "../types";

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
