import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { setRolePermissions } from "@/lib/repo";

const schema = z.object({ permissionIds: z.array(z.string()) });

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ROLES_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const { id } = await params;
  setRolePermissions(id, parsed.data.permissionIds);
  return NextResponse.json({ ok: true });
}
