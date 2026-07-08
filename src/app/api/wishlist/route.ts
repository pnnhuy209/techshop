import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { addToWishlist, getWishlistByUser } from "@/lib/repo";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const products = getWishlistByUser(session.user.id);
  return NextResponse.json({ products });
}

const schema = z.object({ productId: z.string().min(1) });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  addToWishlist(session.user.id, parsed.data.productId);
  return NextResponse.json({ ok: true });
}
