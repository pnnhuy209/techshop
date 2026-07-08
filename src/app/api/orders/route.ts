import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { createOrder, getOrdersByUser, getProductById, setOrderVnpTxnRef, validateCoupon } from "@/lib/repo";
import { createPaymentUrl } from "@/lib/vnpay";

const schema = z.object({
  fullName: z.string().min(1),
  phone: z.string().min(6),
  address: z.string().min(1),
  paymentMethod: z.enum(["COD", "VNPAY"]),
  couponCode: z.string().optional(),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().min(1), price: z.number().min(0) })).min(1),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = getOrdersByUser(session.user.id);
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  const { fullName, phone, address, paymentMethod, couponCode, items } = parsed.data;

  // Validate stock & recompute price server-side from DB (don't trust client price).
  let subtotal = 0;
  const verifiedItems = [];
  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) return NextResponse.json({ error: `Sản phẩm không tồn tại` }, { status: 400 });
    if (product.stock < item.quantity) {
      return NextResponse.json({ error: `${product.name} không đủ hàng` }, { status: 400 });
    }
    subtotal += product.price * item.quantity;
    verifiedItems.push({ productId: product.id, quantity: item.quantity, price: product.price });
  }

  // Recompute discount server-side too — never trust a client-supplied amount.
  let discountAmount = 0;
  if (couponCode) {
    const result = validateCoupon(couponCode, subtotal);
    if (!result.valid) return NextResponse.json({ error: result.error }, { status: 400 });
    discountAmount = result.discountAmount;
  }
  const total = subtotal - discountAmount;

  const order = createOrder({
    userId: session.user.id,
    total,
    discountAmount,
    couponCode: couponCode || null,
    fullName,
    phone,
    address,
    paymentMethod,
    items: verifiedItems,
  });

  if (paymentMethod === "VNPAY") {
    setOrderVnpTxnRef(order.id, order.id);
    const ipAddr = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const paymentUrl = createPaymentUrl({
      orderId: order.id,
      amount: total,
      orderInfo: `Thanh toan don hang ${order.id}`,
      ipAddr,
    });
    return NextResponse.json({ order, paymentUrl });
  }

  return NextResponse.json({ order });
}
