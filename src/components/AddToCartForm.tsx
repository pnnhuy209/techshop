"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import Button from "@/components/ui/Button";

export default function AddToCartForm({
  product,
}: {
  product: { id: string; name: string; slug: string; price: number; imageUrl: string; stock: number };
}) {
  const [qty, setQty] = useState(1);
  const addItem = useCart((s) => s.addItem);
  const router = useRouter();

  if (product.stock === 0) {
    return <p className="font-medium text-red-600">Sản phẩm tạm hết hàng</p>;
  }

  return (
    <div className="flex items-center gap-3">
      <input
        type="number"
        min={1}
        max={product.stock}
        value={qty}
        onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
        className="w-16 rounded-lg border border-slate-300 px-2 py-2.5 text-center text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
      <Button
        onClick={() =>
          addItem(
            { productId: product.id, name: product.name, slug: product.slug, price: product.price, imageUrl: product.imageUrl, stock: product.stock },
            qty
          )
        }
      >
        Thêm vào giỏ
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          addItem(
            { productId: product.id, name: product.name, slug: product.slug, price: product.price, imageUrl: product.imageUrl, stock: product.stock },
            qty
          );
          router.push("/cart");
        }}
      >
        Mua ngay
      </Button>
    </div>
  );
}
