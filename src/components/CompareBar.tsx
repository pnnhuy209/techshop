"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCompare } from "@/store/compare";

export default function CompareBar() {
  const { items, clear } = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-card-hover">
      <span className="text-sm font-medium text-slate-700">{items.length} sản phẩm để so sánh</span>
      <Link
        href="/compare"
        className="rounded-full bg-brand-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
      >
        So sánh ngay
      </Link>
      <button onClick={clear} className="text-sm text-slate-400 hover:text-slate-600">
        Xóa
      </button>
    </div>
  );
}
