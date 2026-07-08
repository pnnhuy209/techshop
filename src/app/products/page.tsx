import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getBrands, getCategories, getProducts, getWishlistProductIds } from "@/lib/repo";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { buttonClasses } from "@/components/ui/Button";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    brand?: string;
    minRating?: string;
  }>;
}) {
  const params = await searchParams;
  const categories = getCategories();
  const brands = getBrands(params.category);
  const products = getProducts({
    categorySlug: params.category,
    search: params.q,
    sort: params.sort as any,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    brand: params.brand || undefined,
    minRating: params.minRating ? Number(params.minRating) : undefined,
  });

  const hasActiveFilters = Boolean(params.q || params.minPrice || params.maxPrice || params.brand || params.minRating);
  const clearFiltersHref = params.category ? `/products?category=${params.category}` : "/products";
  const session = await getServerSession(authOptions);
  const wishlistIds = session?.user ? new Set(getWishlistProductIds(session.user.id)) : new Set<string>();

  return (
    <div className="container-page grid grid-cols-1 gap-6 py-8 md:grid-cols-4">
      <aside className="space-y-6 md:col-span-1">
        <Card className="p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Danh mục</h3>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link
                href="/products"
                className={
                  !params.category
                    ? "font-semibold text-brand-600"
                    : "text-slate-600 hover:text-brand-600 transition-colors"
                }
              >
                Tất cả
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/products?category=${c.slug}`}
                  className={
                    params.category === c.slug
                      ? "font-semibold text-brand-600"
                      : "text-slate-600 hover:text-brand-600 transition-colors"
                  }
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <form className="rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-4">
          {params.category && <input type="hidden" name="category" value={params.category} />}
          {params.sort && <input type="hidden" name="sort" value={params.sort} />}

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Tìm kiếm</h3>
            <Input name="q" defaultValue={params.q} placeholder="Tên sản phẩm, thương hiệu..." />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Khoảng giá</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                name="minPrice"
                min={0}
                defaultValue={params.minPrice}
                placeholder="Từ"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
              <span className="text-slate-400">–</span>
              <input
                type="number"
                name="maxPrice"
                min={0}
                defaultValue={params.maxPrice}
                placeholder="Đến"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          {brands.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Thương hiệu</h3>
              <select name="brand" defaultValue={params.brand ?? ""} className={selectClass}>
                <option value="">Tất cả thương hiệu</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Đánh giá tối thiểu</h3>
            <select name="minRating" defaultValue={params.minRating ?? ""} className={selectClass}>
              <option value="">Tất cả</option>
              <option value="4">Từ 4 sao trở lên</option>
              <option value="3">Từ 3 sao trở lên</option>
              <option value="2">Từ 2 sao trở lên</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button className={buttonClasses("primary", "sm", "flex-1")}>Áp dụng</button>
            {hasActiveFilters && (
              <Link href={clearFiltersHref} className={buttonClasses("outline", "sm")}>
                Xóa lọc
              </Link>
            )}
          </div>
        </form>
      </aside>

      <div className="md:col-span-3">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-slate-500">{products.length} sản phẩm</span>
          <form className="flex items-center gap-2">
            {params.category && <input type="hidden" name="category" value={params.category} />}
            {params.q && <input type="hidden" name="q" value={params.q} />}
            {params.minPrice && <input type="hidden" name="minPrice" value={params.minPrice} />}
            {params.maxPrice && <input type="hidden" name="maxPrice" value={params.maxPrice} />}
            {params.brand && <input type="hidden" name="brand" value={params.brand} />}
            {params.minRating && <input type="hidden" name="minRating" value={params.minRating} />}
            <select name="sort" defaultValue={params.sort ?? "newest"} className={selectClass}>
              <option value="newest">Mới nhất</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
            </select>
            <button className={buttonClasses("outline", "sm")}>Áp dụng</button>
          </form>
        </div>
        {products.length === 0 ? (
          <p className="text-slate-500">Không tìm thấy sản phẩm nào.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} wishlisted={wishlistIds.has(p.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
