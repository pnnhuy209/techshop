import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { validateCoupon } from "@/lib/repo";

const schema = z.object({ code: z.string().min(1), orderTotal: z.number().min(0) });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const result = validateCoupon(parsed.data.code, parsed.data.orderTotal);
  if (!result.valid) return NextResponse.json({ error: result.error }, { status: 400 });

  return NextResponse.json({ discountAmount: result.discountAmount, code: result.coupon.code, type: result.coupon.type, value: result.coupon.value });
}
