import { randomUUID } from "crypto";
import { db } from "../db";
import type { CouponRow, CouponType } from "../types";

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
