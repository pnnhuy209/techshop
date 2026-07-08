import Link from "next/link";
import { formatVND } from "@/lib/format";
import WishlistButton from "@/components/WishlistButton";
import CompareButton from "@/components/CompareButton";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
  brand: string;
  avgRating: number;
  reviewCount: number;
  stock: number;
  categoryId?: string;
  categoryName?: string;
  specs?: string;
}

export default function ProductCard({
  product,
  wishlisted = false,
}: {
  product: ProductCardData;
  wishlisted?: boolean;
}) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5">
        <WishlistButton productId={product.id} initialWishlisted={wishlisted} size="sm" />
        {product.categoryId && product.categoryName && product.specs !== undefined && (
          <CompareButton
            size="sm"
            product={{
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              imageUrl: product.imageUrl,
              brand: product.brand,
              categoryId: product.categoryId,
              categoryName: product.categoryName,
              specs: product.specs,
              avgRating: product.avgRating,
            }}
          />
        )}
      </div>
      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.stock === 0 && (
            <span className="absolute top-2 right-2 rounded-full bg-slate-900/80 px-2 py-1 text-[10px] font-medium text-white">
              Hết hàng
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3.5">
          <span className="text-xs font-medium text-slate-400">{product.brand}</span>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-slate-800">{product.name}</h3>
          <div className="flex items-center gap-1 text-xs text-amber-500">
            <span>{"★".repeat(Math.round(product.avgRating)) + "☆".repeat(5 - Math.round(product.avgRating))}</span>
            <span className="text-slate-400">({product.reviewCount})</span>
          </div>
          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="font-semibold text-brand-700">{formatVND(product.price)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
