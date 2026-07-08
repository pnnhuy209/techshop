import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { getOrderById, getOrderItems, updateOrderStatus } from "@/lib/repo";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (order.userId !== session.user.id && !can(session, PERMISSIONS.ORDERS_MANAGE)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const items = getOrderItems(order.id);
  return NextResponse.json({ order, items });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ORDERS_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const { status } = await req.json();
  const valid = ["PENDING", "PAID", "SHIPPING", "COMPLETED", "CANCELLED"];
  if (!valid.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  updateOrderStatus(id, status);
  return NextResponse.json({ ok: true });
}
