"use client";

import { useRouter } from "next/navigation";

export default function DeleteCouponButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm("Xóa mã giảm giá này?")) return;
        await fetch(`/api/coupons/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="text-sm text-red-500 hover:text-red-600"
    >
      Xóa
    </button>
  );
}
