import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { removeFromWishlist } from "@/lib/repo";

export async function DELETE(req: Request, { params }: { params: Promise<{ productId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { productId } = await params;
  removeFromWishlist(session.user.id, productId);
  return NextResponse.json({ ok: true });
}
