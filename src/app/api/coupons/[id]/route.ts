import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { deleteCoupon } from "@/lib/repo";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.COUPONS_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  deleteCoupon(id);
  return NextResponse.json({ ok: true });
}
