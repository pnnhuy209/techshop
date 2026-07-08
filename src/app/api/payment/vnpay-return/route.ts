import { NextResponse } from "next/server";
import { getOrderByVnpTxnRef, updateOrderStatus } from "@/lib/repo";
import { verifyReturnUrl } from "@/lib/vnpay";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  const valid = verifyReturnUrl(query);
  const txnRef = query.vnp_TxnRef;
  const order = txnRef ? getOrderByVnpTxnRef(txnRef) : undefined;

  if (!valid || !order) {
    return NextResponse.redirect(new URL(`/orders?paymentError=1`, url.origin));
  }

  const responseCode = query.vnp_ResponseCode;
  if (responseCode === "00") {
    updateOrderStatus(order.id, "PAID");
  } else {
    updateOrderStatus(order.id, "CANCELLED");
  }

  return NextResponse.redirect(new URL(`/orders/${order.id}`, url.origin));
}
