import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createUser, getUserByEmail } from "@/lib/repo";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const { name, email, password } = parsed.data;
  if (getUserByEmail(email)) {
    return NextResponse.json({ error: "Email đã được sử dụng" }, { status: 409 });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = createUser({ name, email, password: hashed });
  return NextResponse.json({ id: user.id, name: user.name, email: user.email });
}
