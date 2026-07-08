import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { createCategory, getCategories } from "@/lib/repo";

export async function GET() {
  return NextResponse.json({ categories: getCategories() });
}

const schema = z.object({ name: z.string().min(1), slug: z.string().min(1) });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.CATEGORIES_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  const category = createCategory(parsed.data);
  return NextResponse.json({ category });
}
