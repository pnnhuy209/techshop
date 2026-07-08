"use client";

import { useRouter } from "next/navigation";

export default function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm("Xóa sản phẩm này?")) return;
        await fetch(`/api/products/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="text-sm text-red-500 hover:text-red-600"
    >
      Xóa
    </button>
  );
}
