"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useWallet } from "@/lib/useWallet";

export default function WalletRouteButton({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { signer } = useWallet();

  function handleClick() {
    router.push(signer ? "/role" : "/sign-in");
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
