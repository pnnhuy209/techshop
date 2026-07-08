"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function submit() {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, comment }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Không thể gửi đánh giá");
      return;
    }
    setComment("");
    router.refresh();
  }

  return (
    <Card className="space-y-2.5 p-4">
      <h4 className="text-sm font-medium text-slate-900">Viết đánh giá</h4>
      <div className="flex gap-1 text-xl text-amber-400">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)}>
            {n <= rating ? "★" : "☆"}
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Chia sẻ trải nghiệm của bạn..."
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        rows={3}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button size="sm" disabled={submitting || !comment.trim()} onClick={submit}>
        {submitting ? "Đang gửi..." : "Gửi đánh giá"}
      </Button>
    </Card>
  );
}
