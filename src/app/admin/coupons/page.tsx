import { getAllCoupons } from "@/lib/repo";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import CouponForm from "@/components/CouponForm";
import DeleteCouponButton from "@/components/DeleteCouponButton";

export default function AdminCouponsPage() {
  const coupons = getAllCoupons();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Mã giảm giá ({coupons.length})</h1>
      <CouponForm />

      <Card className="divide-y divide-slate-100">
        {coupons.length === 0 && <p className="p-4 text-sm text-slate-500">Chưa có mã giảm giá nào.</p>}
        {coupons.map((c) => (
          <div key={c.id} className="flex items-center gap-3 p-3 text-sm">
            <div className="flex-1">
              <p className="font-mono font-medium text-slate-800">{c.code}</p>
              <p className="text-xs text-slate-400">
                {c.type === "PERCENT" ? `Giảm ${c.value}%` : `Giảm ${c.value.toLocaleString("vi-VN")}₫`}
                {c.minOrderValue > 0 && ` · Đơn tối thiểu ${c.minOrderValue.toLocaleString("vi-VN")}₫`}
                {` · Đã dùng ${c.usedCount}${c.maxUses !== null ? `/${c.maxUses}` : ""} lượt`}
              </p>
            </div>
            <Badge variant={c.active ? "success" : "default"}>{c.active ? "Đang hoạt động" : "Ngừng"}</Badge>
            <DeleteCouponButton id={c.id} />
          </div>
        ))}
      </Card>
    </div>
  );
}
