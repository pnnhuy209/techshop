import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { createRole, getAllPermissions, getRoles } from "@/lib/repo";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ROLES_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ roles: getRoles(), permissions: getAllPermissions() });
}

const schema = z.object({
  name: z.string().min(2).max(32).regex(/^[A-Za-z0-9_]+$/, "Chỉ dùng chữ, số, gạch dưới"),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ROLES_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  try {
    const role = createRole(parsed.data);
    return NextResponse.json({ role });
  } catch {
    return NextResponse.json({ error: "Vai trò này đã tồn tại" }, { status: 400 });
  }
}
