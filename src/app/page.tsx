import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCategories, getProducts, getWishlistProductIds } from "@/lib/repo";
import ProductCard from "@/components/ProductCard";
import { buttonClasses } from "@/components/ui/Button";

const CATEGORY_ICONS: Record<string, string> = {
  laptop: "💻",
  "dien-thoai": "📱",
  "phu-kien": "🖱️",
  "am-thanh": "🎧",
};

export default async function HomePage() {
  const categories = getCategories();
  const featured = getProducts({ sort: "newest" }).slice(0, 8);
  const session = await getServerSession(authOptions);
  const wishlistIds = session?.user ? new Set(getWishlistProductIds(session.user.id)) : new Set<string>();

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 15% 20%, rgba(99,102,241,0.5), transparent 45%), radial-gradient(circle at 85% 80%, rgba(79,70,229,0.45), transparent 45%)",
          }}
        />
        <div className="container-page relative py-20 sm:py-28 text-center">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-brand-200 mb-5">
            Ưu đãi mỗi ngày cho tín đồ công nghệ
          </span>
          <h1 className="mx-auto max-w-2xl text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Công nghệ chính hãng, <span className="text-brand-300">giá tốt</span> mỗi ngày
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-slate-300">
            Laptop · Điện thoại · Phụ kiện công nghệ — chọn lọc chính hãng, giao nhanh toàn quốc.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link href="/products" className={buttonClasses("primary", "lg")}>
              Mua sắm ngay
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg border border-white/20 px-6 py-3 text-base font-medium text-white hover:bg-white/10 transition-colors"
            >
              Khám phá danh mục
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-12">
        <h2 className="text-lg font-semibold text-slate-900 mb-5">Danh mục nổi bật</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="group flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="text-3xl transition-transform group-hover:scale-110">
                {CATEGORY_ICONS[c.slug] ?? "🔌"}
              </span>
              <span className="font-medium text-slate-800">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-10 sm:py-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Sản phẩm mới</h2>
          <Link href="/products" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Xem tất cả →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} wishlisted={wishlistIds.has(p.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}
