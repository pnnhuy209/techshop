"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { buttonClasses } from "@/components/ui/Button";
import { can, PERMISSIONS } from "@/lib/permissions";

export default function Navbar() {
  const { data: session } = useSession();
  const count = useCart((s) => s.count());
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-40">
      <div className="container-page flex items-center justify-between py-3.5 gap-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white text-sm">
            T
          </span>
          TechShop
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/products" className="hover:text-brand-600 transition-colors">
            Sản phẩm
          </Link>
          {session && (
            <Link href="/orders" className="hover:text-brand-600 transition-colors">
              Đơn hàng của tôi
            </Link>
          )}
          {session && (
            <Link href="/wishlist" className="hover:text-brand-600 transition-colors">
              Yêu thích
            </Link>
          )}
          {can(session, PERMISSIONS.ADMIN_DASHBOARD) && (
            <Link href="/admin" className="hover:text-brand-600 transition-colors">
              Quản trị
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-brand-600 transition-colors"
          >
            <span aria-hidden>🛒</span>
            <span className="hidden sm:inline">Giỏ hàng</span>
            {mounted && count > 0 && (
              <span className="absolute -top-2 -right-3 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          {session ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden sm:inline text-slate-500">{session.user?.name}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-slate-500 hover:text-red-600 transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm">
              <Link href="/login" className="font-medium text-slate-600 hover:text-brand-600 transition-colors">
                Đăng nhập
              </Link>
              <Link href="/register" className={buttonClasses("primary", "sm")}>
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
