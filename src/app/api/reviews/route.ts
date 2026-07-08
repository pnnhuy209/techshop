import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { createReview, hasUserPurchasedProduct } from "@/lib/repo";

const schema = z.object({
  productId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const { productId, rating, comment } = parsed.data;
  if (!hasUserPurchasedProduct(session.user.id, productId)) {
    return NextResponse.json({ error: "Bạn cần mua sản phẩm này để đánh giá" }, { status: 403 });
  }

  const id = createReview({ userId: session.user.id, productId, rating, comment });
  return NextResponse.json({ id });
}
