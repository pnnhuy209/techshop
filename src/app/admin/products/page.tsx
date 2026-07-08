import Link from "next/link";
import { getProducts } from "@/lib/repo";
import { formatVND } from "@/lib/format";
import DeleteProductButton from "@/components/DeleteProductButton";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export default function AdminProductsPage() {
  const products = getProducts();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Sản phẩm ({products.length})</h1>
        <Link href="/admin/products/new" className={buttonClasses("primary", "sm")}>
          + Thêm sản phẩm
        </Link>
      </div>
      <Card className="divide-y divide-slate-100">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-3 text-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.imageUrl} alt={p.name} className="h-12 w-12 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="font-medium text-slate-800">{p.name}</p>
              <p className="text-xs text-slate-400">
                {p.categoryName} · Kho: {p.stock}
              </p>
            </div>
            <span className="font-semibold text-brand-700">{formatVND(p.price)}</span>
            <Link href={`/admin/products/${p.id}`} className="font-medium text-brand-600 hover:text-brand-700">
              Sửa
            </Link>
            <DeleteProductButton id={p.id} />
          </div>
        ))}
      </Card>
    </div>
  );
}
