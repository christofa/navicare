"use client";
// A tiny hook so any page can ask: "which wallet is connected?"
import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";

export function useWallet() {
  const { open, disconnect } = ccc.useCcc(); // open() shows the wallet pop-up
  const signer = ccc.useSigner(); // exists only while a wallet is connected

  // Remember WHICH signer an address belongs to, so a stale address is never shown.
  const [found, setFound] = useState<{ owner: object; address: string } | null>(null);
  const [addressFailure, setAddressFailure] = useState<{ owner: object; message: string } | null>(null);

  useEffect(() => {
    if (!signer) return;

    let active = true;

    // setFound runs later, when the wallet answers (not during the effect itself), so React is happy.
    signer.getRecommendedAddress().then((address) => {
      if (active) setFound({ owner: signer, address });
    }).catch(() => {
      if (active) {
        setAddressFailure({
          owner: signer,
          message: "Could not read your wallet address. Disconnect and try again.",
        });
      }
    });

    return () => {
      active = false;
    };
  }, [signer]);

  // No signer (disconnected) or an address from an older signer -> null.
  const address = signer && found?.owner === signer ? found.address : null;
  const addressError = signer && addressFailure?.owner === signer ? addressFailure.message : null;

  return { address, signer, connect: open, disconnect, addressError };
}
