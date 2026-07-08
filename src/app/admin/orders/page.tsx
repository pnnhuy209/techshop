import { getAllOrders } from "@/lib/repo";
import { formatVND } from "@/lib/format";
import OrderStatusSelect from "@/components/OrderStatusSelect";
import Card from "@/components/ui/Card";

export default function AdminOrdersPage() {
  const orders = getAllOrders();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Đơn hàng ({orders.length})</h1>
      <Card className="divide-y divide-slate-100">
        {orders.map((o) => (
          <div key={o.id} className="flex items-center gap-3 p-3 text-sm">
            <div className="flex-1">
              <p className="font-medium text-slate-800">
                #{o.id.slice(0, 8)} · {o.userName}
              </p>
              <p className="text-xs text-slate-400">
                {o.userEmail} · {new Date(o.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
            <span className="font-semibold text-brand-700">{formatVND(o.total)}</span>
            <OrderStatusSelect orderId={o.id} status={o.status} />
          </div>
        ))}
      </Card>
    </div>
  );
}
