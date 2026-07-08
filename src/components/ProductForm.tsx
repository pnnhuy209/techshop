"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  brand: string;
  specs: string;
  categoryId: string;
}

export default function ProductForm({
  categories,
  initial,
}: {
  categories: CategoryOption[];
  initial?: ProductFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(
    initial ?? {
      name: "",
      slug: "",
      description: "",
      price: 0,
      imageUrl: "",
      stock: 0,
      brand: "",
      specs: "{}",
      categoryId: categories[0]?.id ?? "",
    }
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function submit() {
    setSubmitting(true);
    setError("");
    const url = values.id ? `/api/products/${values.id}` : "/api/products";
    const method = values.id ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Lưu thất bại");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 transition-colors";

  return (
    <Card className="max-w-xl space-y-3 p-6">
      <Input value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Tên sản phẩm" />
      <Input
        value={values.slug}
        onChange={(e) => set("slug", e.target.value)}
        placeholder="Slug (vd: iphone-15-pro-max)"
      />
      <textarea
        value={values.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Mô tả sản phẩm"
        className={selectClass}
        rows={3}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          type="number"
          value={values.price}
          onChange={(e) => set("price", Number(e.target.value))}
          placeholder="Giá (VNĐ)"
        />
        <Input
          type="number"
          value={values.stock}
          onChange={(e) => set("stock", Number(e.target.value))}
          placeholder="Tồn kho"
        />
      </div>
      <Input value={values.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Thương hiệu" />
      <Input
        value={values.imageUrl}
        onChange={(e) => set("imageUrl", e.target.value)}
        placeholder="URL hình ảnh"
      />
      <select value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={selectClass}>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <textarea
        value={values.specs}
        onChange={(e) => set("specs", e.target.value)}
        placeholder='Thông số kỹ thuật (JSON), vd: {"CPU":"Apple A17","RAM":"8GB"}'
        className={`${selectClass} font-mono text-xs`}
        rows={3}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button disabled={submitting} onClick={submit}>
        {submitting ? "Đang lưu..." : "Lưu sản phẩm"}
      </Button>
    </Card>
  );
}
