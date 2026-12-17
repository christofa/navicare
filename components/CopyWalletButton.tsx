"use client";

import { useState } from "react";

export default function CopyWalletButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyAddress}
      className="rounded-lg px-2 py-1 text-xs font-bold text-forest ring-1 ring-forest/25 hover:bg-mint"
      aria-label="Copy wallet address"
    >
      {copied ? "Copied" : "Copy wallet"}
    </button>
  );
}
