"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function WishlistButton({
  productId,
  initialWishlisted = false,
  size = "md",
}: {
  productId: string;
  initialWishlisted?: boolean;
  size?: "sm" | "md";
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [pending, setPending] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session?.user) {
      router.push("/login");
      return;
    }
    setPending(true);
    const next = !wishlisted;
    setWishlisted(next);
    if (next) {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
    } else {
      await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
    }
    setPending(false);
    router.refresh();
  }

  const dim = size === "sm" ? "h-8 w-8 text-base" : "h-10 w-10 text-lg";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={wishlisted ? "Bỏ yêu thích" : "Yêu thích"}
      title={wishlisted ? "Bỏ yêu thích" : "Yêu thích"}
      className={`flex ${dim} items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-60 ${
        wishlisted ? "text-red-500" : "text-slate-400"
      }`}
    >
      {wishlisted ? "♥" : "♡"}
    </button>
  );
}
