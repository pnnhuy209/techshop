"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCompare } from "@/store/compare";
import { formatVND } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";

export default function ComparePage() {
  const { items, removeItem, clear } = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <p className="mb-2 text-4xl">⇄</p>
        <p className="mb-5 text-slate-500">Chưa có sản phẩm nào để so sánh.</p>
        <Link href="/products" className={buttonClasses("primary", "md")}>
          Chọn sản phẩm
        </Link>
      </div>
    );
  }

  const specsList = items.map((item) => {
    try {
      return JSON.parse(item.specs) as Record<string, string>;
    } catch {
      return {};
    }
  });
  const specKeys = Array.from(new Set(specsList.flatMap((s) => Object.keys(s))));

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">So sánh sản phẩm ({items.length})</h1>
        <button onClick={clear} className="text-sm text-red-500 hover:text-red-600">
          Xóa tất cả
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <td className="w-40" />
              {items.map((item) => (
                <th key={item.productId} className="p-3 align-top font-normal">
                  <div className="relative">
                    <button
                      onClick={() => removeItem(item.productId)}
                      aria-label="Bỏ khỏi so sánh"
                      className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
                    >
                      ×
                    </button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl} alt={item.name} className="mx-auto h-28 w-28 rounded-lg object-cover" />
                    <Link
                      href={`/products/${item.slug}`}
                      className="mt-2 block text-center font-medium text-slate-800 hover:text-brand-600"
                    >
                      {item.name}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-100">
              <td className="p-3 text-slate-500">Giá</td>
              {items.map((item) => (
                <td key={item.productId} className="p-3 text-center font-semibold text-brand-700">
                  {formatVND(item.price)}
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-100 bg-slate-50">
              <td className="p-3 text-slate-500">Thương hiệu</td>
              {items.map((item) => (
                <td key={item.productId} className="p-3 text-center text-slate-800">
                  {item.brand}
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-100">
              <td className="p-3 text-slate-500">Danh mục</td>
              {items.map((item) => (
                <td key={item.productId} className="p-3 text-center text-slate-800">
                  {item.categoryName}
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-100 bg-slate-50">
              <td className="p-3 text-slate-500">Đánh giá</td>
              {items.map((item) => (
                <td key={item.productId} className="p-3 text-center text-amber-500">
                  {"★".repeat(Math.round(item.avgRating)) + "☆".repeat(5 - Math.round(item.avgRating))}
                </td>
              ))}
            </tr>
            {specKeys.map((key, idx) => (
              <tr key={key} className={`border-t border-slate-100 ${idx % 2 === 1 ? "bg-slate-50" : ""}`}>
                <td className="p-3 text-slate-500">{key}</td>
                {items.map((item, i) => (
                  <td key={item.productId} className="p-3 text-center text-slate-800">
                    {specsList[i][key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
