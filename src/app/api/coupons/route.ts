import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { createCoupon, getAllCoupons } from "@/lib/repo";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.COUPONS_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const coupons = getAllCoupons();
  return NextResponse.json({ coupons });
}

const schema = z.object({
  code: z.string().min(3),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().min(1),
  minOrderValue: z.number().min(0).optional(),
  maxUses: z.number().min(1).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.COUPONS_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  if (parsed.data.type === "PERCENT" && parsed.data.value > 100) {
    return NextResponse.json({ error: "Phần trăm giảm giá không được vượt quá 100" }, { status: 400 });
  }

  try {
    const coupon = createCoupon(parsed.data);
    return NextResponse.json({ coupon });
  } catch {
    return NextResponse.json({ error: "Mã giảm giá này đã tồn tại" }, { status: 400 });
  }
}
