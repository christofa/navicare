"use client";
// A tiny hook so any page can ask: "which wallet is connected?"
import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";

export function useWallet() {
  const { open, disconnect } = ccc.useCcc(); // open() shows the wallet pop-up
  const signer = ccc.useSigner(); // exists only while a wallet is connected

  // Remember WHICH signer an address belongs to, so a stale address is never shown.
  const [found, setFound] = useState<{ owner: object; address: string } | null>(null);

  useEffect(() => {
    if (!signer) return;
    let active = true;
    // setFound runs later, when the wallet answers (not during the effect itself), so React is happy.
    signer.getRecommendedAddress().then((address) => {
      if (active) setFound({ owner: signer, address });
    });
    return () => {
      active = false;
    };
  }, [signer]);

  // No signer (disconnected) or an address from an older signer -> null.
  const address = signer && found?.owner === signer ? found.address : null;

  return { address, signer, connect: open, disconnect };
}