"use client";

import { useState } from "react";

export function OrderStatusForm({
  orderId,
  initialStatus,
  initialPaymentStatus,
}: {
  orderId: string;
  initialStatus: string;
  initialPaymentStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status, payment_status: paymentStatus, verified_by: "admin" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ text: data.error || "Update failed", isError: true });
      } else {
        setFeedback({ text: "Updated successfully", isError: false });
        window.location.reload();
      }
    } catch (err) {
      setFeedback({ text: err instanceof Error ? err.message : "Network error", isError: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex gap-2 items-center bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3">
        <label className="text-xs text-neutral-400">Status</label>
        <select
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-neutral-950 border border-neutral-800 rounded px-1 py-0.5 text-xs text-neutral-200"
        >
          <option>pending</option>
          <option>processing</option>
          <option>shipped</option>
          <option>delivered</option>
          <option>cancelled</option>
        </select>
        <label className="text-xs text-neutral-400 ml-2">Payment</label>
        <select
          name="payment_status"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="bg-neutral-950 border border-neutral-800 rounded px-1 py-0.5 text-xs text-neutral-200"
        >
          <option>unverified</option>
          <option>verified</option>
          <option>rejected</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="ml-2 bg-neutral-50 text-neutral-950 rounded px-3 py-1 text-xs font-medium hover:bg-white transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update"}
        </button>
      </form>
      {feedback && (
        <p className={`text-xs ${feedback.isError ? "text-rose-400" : "text-emerald-400"}`}>{feedback.text}</p>
      )}
    </div>
  );
}
