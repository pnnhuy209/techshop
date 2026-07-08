import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { deleteRole } from "@/lib/repo";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ROLES_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const result = deleteRole(id);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
