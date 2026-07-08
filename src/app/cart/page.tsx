"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { formatVND } from "@/lib/format";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <p className="mb-2 text-4xl">🛒</p>
        <p className="mb-5 text-slate-500">Giỏ hàng của bạn đang trống.</p>
        <Link href="/products" className={buttonClasses("primary", "md")}>
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-3xl space-y-4 py-8">
      <h1 className="text-xl font-bold text-slate-900">Giỏ hàng ({items.length} sản phẩm)</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.productId} className="flex items-center gap-3 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.imageUrl} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
            <div className="flex-1">
              <Link href={`/products/${item.slug}`} className="text-sm font-medium text-slate-800 hover:text-brand-600">
                {item.name}
              </Link>
              <div className="text-sm font-semibold text-brand-700">{formatVND(item.price)}</div>
            </div>
            <input
              type="number"
              min={1}
              max={item.stock}
              value={item.quantity}
              onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
              className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-center text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <button onClick={() => removeItem(item.productId)} className="text-sm text-red-500 hover:text-red-600">
              Xóa
            </button>
          </Card>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-lg font-semibold text-slate-900">Tổng cộng: {formatVND(total())}</span>
        <Link href="/checkout" className={buttonClasses("primary", "lg")}>
          Thanh toán
        </Link>
      </div>
    </div>
  );
}
