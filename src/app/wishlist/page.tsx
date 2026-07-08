import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getWishlistByUser } from "@/lib/repo";
import ProductCard from "@/components/ProductCard";
import { buttonClasses } from "@/components/ui/Button";

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/wishlist");

  const products = getWishlistByUser(session.user.id);

  return (
    <div className="container-page py-8">
      <h1 className="mb-5 text-xl font-bold text-slate-900">Sản phẩm yêu thích ({products.length})</h1>
      {products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-2 text-4xl">♡</p>
          <p className="mb-5 text-slate-500">Bạn chưa lưu sản phẩm yêu thích nào.</p>
          <Link href="/products" className={buttonClasses("primary", "md")}>
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
