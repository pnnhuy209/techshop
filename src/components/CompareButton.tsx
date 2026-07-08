"use client";

import { useEffect, useState } from "react";
import { useCompare, MAX_COMPARE_ITEMS, type CompareItem } from "@/store/compare";

export default function CompareButton({ product, size = "md" }: { product: CompareItem; size?: "sm" | "md" }) {
  const { items, addItem, removeItem } = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const active = mounted && items.some((i) => i.productId === product.productId);
  const full = mounted && items.length >= MAX_COMPARE_ITEMS && !active;

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (active) {
      removeItem(product.productId);
    } else if (!full) {
      addItem(product);
    }
  }

  const dim = size === "sm" ? "h-8 w-8 text-sm" : "h-10 w-10 text-base";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={full}
      aria-label={active ? "Bỏ khỏi so sánh" : "Thêm vào so sánh"}
      title={full ? `Chỉ so sánh tối đa ${MAX_COMPARE_ITEMS} sản phẩm` : active ? "Bỏ khỏi so sánh" : "Thêm vào so sánh"}
      className={`flex ${dim} items-center justify-center rounded-full shadow-sm backdrop-blur transition-colors disabled:opacity-40 ${
        active ? "bg-brand-600 text-white" : "bg-white/90 text-slate-400 hover:bg-white"
      }`}
    >
      ⇄
    </button>
  );
}
