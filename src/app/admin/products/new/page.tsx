import { getCategories } from "@/lib/repo";
import ProductForm from "@/components/ProductForm";

export default function NewProductPage() {
  const categories = getCategories().map((c) => ({ id: c.id, name: c.name }));
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Thêm sản phẩm mới</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
