"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/store/cart";
import { formatVND } from "@/lib/format";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, total, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "VNPAY">("COD");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (session?.user?.name) setFullName(session.user.name);
  }, [session]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login?callbackUrl=/checkout");
  }, [status, router]);

  if (!mounted || status === "loading") return null;

  if (items.length === 0) {
    return <div className="container-page max-w-xl py-16 text-center text-slate-500">Giỏ hàng trống.</div>;
  }

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    setCouponError("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), orderTotal: total() }),
    });
    const data = await res.json();
    setApplyingCoupon(false);
    if (!res.ok) {
      setCouponError(data.error || "Mã giảm giá không hợp lệ");
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  const finalTotal = total() - (appliedCoupon?.discountAmount ?? 0);

  async function submit() {
    setError("");
    if (!fullName || !phone || !address) {
      setError("Vui lòng điền đầy đủ thông tin giao hàng.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        address,
        paymentMethod,
        couponCode: appliedCoupon?.code,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Đặt hàng thất bại");
      return;
    }

    if (paymentMethod === "VNPAY" && data.paymentUrl) {
      clear();
      window.location.href = data.paymentUrl;
      return;
    }

    clear();
    router.push(`/orders/${data.order.id}`);
  }

  return (
    <div className="container-page grid max-w-3xl gap-8 py-8 md:grid-cols-2">
      <div className="space-y-3">
        <h1 className="mb-2 text-xl font-bold text-slate-900">Thông tin giao hàng</h1>
        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Họ và tên" />
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" />
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Địa chỉ giao hàng"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          rows={3}
        />

        <h2 className="pt-2 font-semibold text-slate-900">Phương thức thanh toán</h2>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="radio" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
          Thanh toán khi nhận hàng (COD)
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="radio" checked={paymentMethod === "VNPAY"} onChange={() => setPaymentMethod("VNPAY")} />
          Thanh toán qua VNPay (sandbox)
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button disabled={submitting} onClick={submit} className="w-full">
          {submitting ? "Đang xử lý..." : "Đặt hàng"}
        </Button>
      </div>

      <div className="space-y-3">
        <h2 className="font-semibold text-slate-900">Đơn hàng</h2>
        <Card className="divide-y divide-slate-100">
          {items.map((i) => (
            <div key={i.productId} className="flex items-center justify-between p-3 text-sm">
              <span className="text-slate-700">
                {i.name} × {i.quantity}
              </span>
              <span className="font-medium text-slate-900">{formatVND(i.price * i.quantity)}</span>
            </div>
          ))}
        </Card>

        <div>
          {appliedCoupon ? (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm">
              <span className="font-medium text-emerald-700">Đã áp dụng mã “{appliedCoupon.code}”</span>
              <button onClick={removeCoupon} className="text-emerald-700 hover:text-emerald-900">
                Bỏ
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Mã giảm giá"
                className="flex-1"
              />
              <Button variant="outline" size="md" disabled={applyingCoupon} onClick={applyCoupon}>
                {applyingCoupon ? "Đang kiểm tra..." : "Áp dụng"}
              </Button>
            </div>
          )}
          {couponError && <p className="mt-1.5 text-sm text-red-600">{couponError}</p>}
        </div>

        <div className="space-y-1.5 border-t border-slate-200 pt-2">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Tạm tính</span>
            <span>{formatVND(total())}</span>
          </div>
          {appliedCoupon && (
            <div className="flex items-center justify-between text-sm text-emerald-600">
              <span>Giảm giá</span>
              <span>-{formatVND(appliedCoupon.discountAmount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-lg font-semibold">
            <span className="text-slate-900">Tổng cộng</span>
            <span className="text-brand-700">{formatVND(finalTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
