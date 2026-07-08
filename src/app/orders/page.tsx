import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getOrdersByUser } from "@/lib/repo";
import { formatVND } from "@/lib/format";
import Card from "@/components/ui/Card";
import Badge, { BadgeVariant } from "@/components/ui/Badge";

const statusLabel: Record<string, string> = {
  PENDING: "Chờ xử lý",
  PAID: "Đã thanh toán",
  SHIPPING: "Đang giao",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

const statusVariant: Record<string, BadgeVariant> = {
  PENDING: "warning",
  PAID: "brand",
  SHIPPING: "brand",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/orders");

  const orders = getOrdersByUser(session.user.id);

  return (
    <div className="container-page max-w-3xl space-y-4 py-8">
      <h1 className="text-xl font-bold text-slate-900">Đơn hàng của tôi</h1>
      {orders.length === 0 && <p className="text-slate-500">Bạn chưa có đơn hàng nào.</p>}
      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/orders/${o.id}`}>
            <Card className="flex items-center justify-between p-4 transition-all hover:-translate-y-0.5 hover:shadow-card-hover">
              <div>
                <p className="text-sm font-medium text-slate-800">Mã đơn: {o.id.slice(0, 8)}</p>
                <p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleString("vi-VN")}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="font-semibold text-brand-700">{formatVND(o.total)}</p>
                <Badge variant={statusVariant[o.status]}>{statusLabel[o.status]}</Badge>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
