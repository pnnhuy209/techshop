import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="container-page grid gap-6 py-8 md:grid-cols-5">
      <aside className="space-y-1 text-sm md:col-span-1">
        <Link
          href="/admin"
          className="block rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-white hover:text-brand-600 transition-colors"
        >
          Tổng quan
        </Link>
        <Link
          href="/admin/products"
          className="block rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-white hover:text-brand-600 transition-colors"
        >
          Sản phẩm
        </Link>
        <Link
          href="/admin/orders"
          className="block rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-white hover:text-brand-600 transition-colors"
        >
          Đơn hàng
        </Link>
        <Link
          href="/admin/coupons"
          className="block rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-white hover:text-brand-600 transition-colors"
        >
          Mã giảm giá
        </Link>
      </aside>
      <div className="md:col-span-4">{children}</div>
    </div>
  );
}
