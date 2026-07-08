import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getOrderById, getOrderItems } from "@/lib/repo";
import { formatVND } from "@/lib/format";
import { can, PERMISSIONS } from "@/lib/permissions";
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

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/login?callbackUrl=/orders/${id}`);

  const order = getOrderById(id);
  if (!order) notFound();
  if (order.userId !== session.user.id && !can(session, PERMISSIONS.ORDERS_MANAGE)) notFound();

  const items = getOrderItems(order.id);

  return (
    <div className="container-page max-w-3xl space-y-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Đơn hàng #{order.id.slice(0, 8)}</h1>
        <Badge variant={statusVariant[order.status]}>{statusLabel[order.status]}</Badge>
      </div>
      <Card className="space-y-1.5 p-4 text-sm">
        <p>
          <span className="text-slate-500">Người nhận:</span> {order.fullName} · {order.phone}
        </p>
        <p>
          <span className="text-slate-500">Địa chỉ:</span> {order.address}
        </p>
        <p>
          <span className="text-slate-500">Thanh toán:</span> {order.paymentMethod}
        </p>
        <p>
          <span className="text-slate-500">Ngày đặt:</span> {new Date(order.createdAt).toLocaleString("vi-VN")}
        </p>
      </Card>

      <Card className="divide-y divide-slate-100">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.productImage} alt={item.productName} className="h-14 w-14 rounded-lg object-cover" />
            <div className="flex-1 text-sm">
              <p className="font-medium text-slate-800">{item.productName}</p>
              <p className="text-slate-500">Số lượng: {item.quantity}</p>
            </div>
            <span className="text-sm font-semibold text-slate-900">{formatVND(item.price * item.quantity)}</span>
          </div>
        ))}
      </Card>

      <div className="space-y-1.5">
        {order.discountAmount > 0 && (
          <div className="flex justify-end gap-2 text-sm text-emerald-600">
            <span>Đã giảm giá ({order.couponCode}):</span>
            <span>-{formatVND(order.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-end text-lg font-semibold">
          Tổng cộng: <span className="ml-2 text-brand-700">{formatVND(order.total)}</span>
        </div>
      </div>
    </div>
  );
}
