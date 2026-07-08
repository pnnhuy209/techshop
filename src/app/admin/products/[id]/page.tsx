import { notFound } from "next/navigation";
import { getCategories, getProductById } from "@/lib/repo";
import ProductForm from "@/components/ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();
  const categories = getCategories().map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Sửa sản phẩm</h1>
      <ProductForm categories={categories} initial={{ id: product.id, name: product.name, slug: product.slug, description: product.description, price: product.price, imageUrl: product.imageUrl, stock: product.stock, brand: product.brand, specs: product.specs, categoryId: product.categoryId }} />
    </div>
  );
}
