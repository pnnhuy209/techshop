"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function CouponForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState(10);
  const [minOrderValue, setMinOrderValue] = useState(0);
  const [maxUses, setMaxUses] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        type,
        value,
        minOrderValue,
        maxUses: maxUses ? Number(maxUses) : null,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Tạo mã thất bại");
      return;
    }
    setCode("");
    setValue(10);
    setMinOrderValue(0);
    setMaxUses("");
    router.refresh();
  }

  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 transition-colors";

  return (
    <Card className="max-w-xl space-y-3 p-6">
      <h3 className="text-sm font-semibold text-slate-900">Tạo mã giảm giá mới</h3>
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Mã (vd: SALE20)"
      />
      <div className="grid grid-cols-2 gap-3">
        <select value={type} onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")} className={selectClass}>
          <option value="PERCENT">Giảm theo % </option>
          <option value="FIXED">Giảm số tiền cố định</option>
        </select>
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          placeholder={type === "PERCENT" ? "Phần trăm (vd: 10)" : "Số tiền (VNĐ)"}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          type="number"
          value={minOrderValue}
          onChange={(e) => setMinOrderValue(Number(e.target.value))}
          placeholder="Đơn tối thiểu (VNĐ)"
        />
        <Input
          type="number"
          value={maxUses}
          onChange={(e) => setMaxUses(e.target.value)}
          placeholder="Số lượt dùng tối đa (để trống = không giới hạn)"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button disabled={submitting || !code} onClick={submit}>
        {submitting ? "Đang tạo..." : "Tạo mã"}
      </Button>
    </Card>
  );
}
