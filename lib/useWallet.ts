"use client";

import { ccc } from "@ckb-ccc/connector-react";

export function useWallet() {
  const { open, disconnect, isOpen } = ccc.useCcc();
  const signer = ccc.useSigner();

  return { signer, connect: open, disconnect, isOpen };
}
