import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getProductBySlug,
  getRelatedProducts,
  getReviewsByProduct,
  getWishlistProductIds,
  hasUserPurchasedProduct,
} from "@/lib/repo";
import { formatVND } from "@/lib/format";
import AddToCartForm from "@/components/AddToCartForm";
import ReviewForm from "@/components/ReviewForm";
import ProductCard from "@/components/ProductCard";
import WishlistButton from "@/components/WishlistButton";
import CompareButton from "@/components/CompareButton";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const reviews = getReviewsByProduct(product.id);
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const related = getRelatedProducts(product.categoryId, product.id, 4);
  const session = await getServerSession(authOptions);
  const canReview = session?.user ? hasUserPurchasedProduct(session.user.id, product.id) : false;
  const wishlistIds = session?.user ? new Set(getWishlistProductIds(session.user.id)) : new Set<string>();

  let specs: Record<string, string> = {};
  try {
    specs = JSON.parse(product.specs);
  } catch {
    specs = {};
  }

  return (
    <div className="container-page space-y-10 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div className="space-y-4">
          <div>
            <span className="text-xs font-medium text-slate-400">
              {product.categoryName} · {product.brand}
            </span>
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <div className="mt-1.5 flex items-center gap-2 text-sm text-amber-500">
              <span>{"★".repeat(Math.round(avgRating)) + "☆".repeat(5 - Math.round(avgRating))}</span>
              <span className="text-slate-400">({reviews.length} đánh giá)</span>
            </div>
          </div>
          <div className="text-3xl font-bold text-brand-700">{formatVND(product.price)}</div>
          <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
          {product.stock > 0 ? (
            <Badge variant="success">Còn {product.stock} sản phẩm</Badge>
          ) : (
            <Badge variant="danger">Hết hàng</Badge>
          )}
          <div className="flex items-center gap-3">
            <AddToCartForm
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                imageUrl: product.imageUrl,
                stock: product.stock,
              }}
            />
            <WishlistButton productId={product.id} initialWishlisted={wishlistIds.has(product.id)} />
            <CompareButton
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
                avgRating,
              }}
            />
          </div>

          {Object.keys(specs).length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-sm font-medium text-slate-900">Thông số kỹ thuật</h3>
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(specs).map(([k, v]) => (
                    <tr key={k} className="border-b border-slate-100 last:border-0">
                      <td className="w-1/3 py-1.5 text-slate-500">{k}</td>
                      <td className="py-1.5 text-slate-800">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} wishlisted={wishlistIds.has(p.id)} />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Đánh giá từ khách hàng</h2>
        {canReview && <ReviewForm productId={product.id} />}
        {!canReview && session?.user && (
          <p className="text-sm text-slate-500">Bạn cần mua sản phẩm này để có thể đánh giá.</p>
        )}
        {!session?.user && <p className="text-sm text-slate-500">Đăng nhập và mua hàng để đánh giá sản phẩm.</p>}

        <div className="space-y-3">
          {reviews.length === 0 && <p className="text-sm text-slate-500">Chưa có đánh giá nào.</p>}
          {reviews.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800">{r.userName}</span>
                <span className="text-sm text-amber-400">{"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
