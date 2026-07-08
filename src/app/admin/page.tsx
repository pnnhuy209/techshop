import { getAllOrders, getProducts } from "@/lib/repo";
import { formatVND } from "@/lib/format";
import Card from "@/components/ui/Card";
import Badge, { BadgeVariant } from "@/components/ui/Badge";

const statusVariant: Record<string, BadgeVariant> = {
  PENDING: "warning",
  PAID: "brand",
  SHIPPING: "brand",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export default function AdminDashboard() {
  const orders = getAllOrders();
  const products = getProducts();
  const revenue = orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Tổng quan</h1>
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-slate-500">Tổng đơn hàng</p>
          <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Sản phẩm</p>
          <p className="text-2xl font-bold text-slate-900">{products.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Doanh thu</p>
          <p className="text-2xl font-bold text-brand-700">{formatVND(revenue)}</p>
        </Card>
      </div>

      <div>
        <h2 className="mb-2 font-semibold text-slate-900">Đơn hàng gần đây</h2>
        <Card className="divide-y divide-slate-100">
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="flex items-center justify-between p-3 text-sm">
              <span className="text-slate-700">
                {o.userName} · #{o.id.slice(0, 8)}
              </span>
              <span className="font-medium text-slate-900">{formatVND(o.total)}</span>
              <Badge variant={statusVariant[o.status]}>{o.status}</Badge>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
