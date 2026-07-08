import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { createProduct, getProducts } from "@/lib/repo";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const products = getProducts({
    categorySlug: searchParams.get("category") || undefined,
    search: searchParams.get("q") || undefined,
  });
  return NextResponse.json({ products });
}

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  price: z.number().min(0),
  imageUrl: z.string().min(1),
  stock: z.number().min(0),
  brand: z.string().min(1),
  specs: z.string().default("{}"),
  categoryId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.PRODUCTS_MANAGE)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  const product = createProduct(parsed.data);
  return NextResponse.json({ product });
}
