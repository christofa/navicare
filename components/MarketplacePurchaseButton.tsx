"use client";

import { useState } from "react";

type PurchaseResult = {
  ok?: boolean;
  error?: string;
  paymentMode?: "mock" | "live";
  paymentRef?: string;
  amountShannons?: string | null;
};

function formatCkb(shannons: string) {
  const amount = BigInt(shannons);
  const ckb = BigInt(100_000_000);
  const whole = amount / ckb;
  const fraction = (amount % ckb).toString().padStart(8, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

export default function MarketplacePurchaseButton({ listingId }: { listingId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function purchase() {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/marketplace/purchases", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      const result = (await response.json().catch(() => null)) as PurchaseResult | null;
      if (!response.ok || !result?.ok) {
        setError(result?.error ?? "Purchase could not be completed.");
        return;
      }
      if (result.paymentMode === "live") {
        const amount = result.amountShannons ? `${formatCkb(result.amountShannons)} testnet CKB` : "testnet CKB";
        setMessage(`Paid ${amount} through Fiber. Hash: ${result.paymentRef}`);
      } else {
        setMessage("Simulated Fiber purchase completed.");
      }
    } catch {
      setError("Could not reach the purchase service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button onClick={purchase} disabled={busy} className="rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
        {busy ? "Confirming payment…" : "Purchase"}
      </button>
      {message && <p role="status" className="max-w-64 break-words text-right text-xs text-forest">{message}</p>}
      {error && <p role="alert" className="max-w-64 text-right text-xs text-alert">{error}</p>}
    </div>
  );
}
