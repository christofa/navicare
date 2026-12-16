"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ensureWalletAuthenticated } from "@/lib/wallet-login";
import { useWallet } from "@/lib/useWallet";

type Props = {
  href: string;
  className: string;
  children: ReactNode;
  forceWalletPicker?: boolean;
};

// The wallet list can close a moment BEFORE the wallet (for example MetaMask) has finished connecting.
// So when the list closes and no wallet is there yet, we wait this long before deciding
// that the person cancelled.
const CANCEL_GRACE_MS = 20_000;

function errorMessage(error: unknown) {
  return error instanceof Error && error.message
    ? error.message
    : "Wallet sign-in failed. Please try again.";
}

export default function WalletActionButton({
  href,
  className,
  children,
  forceWalletPicker = false,
}: Props) {
  const router = useRouter();
  const { signer, connect, disconnect, isOpen } = useWallet();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loginStarted = useRef(false);
  const needsFreshConnection = useRef(false);
  const pickerWasOpen = useRef(false);

  const finishSignIn = useCallback(async (walletSigner: NonNullable<typeof signer>) => {
    if (loginStarted.current) return;
    loginStarted.current = true;

    try {
      const walletAddress = await walletSigner.getRecommendedAddress();
      await ensureWalletAuthenticated(walletAddress, walletSigner);
      router.replace(href);
      router.refresh(); // so the pages behind the lock see the new login cookie
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      loginStarted.current = false;
      needsFreshConnection.current = false;
      pickerWasOpen.current = false;
      setPending(false);
    }
  }, [href, router]);

  // When a wallet becomes ready, continue with the sign-in.
  useEffect(() => {
    if (!pending) return;

    if (needsFreshConnection.current) {
      if (signer) return;
      needsFreshConnection.current = false;
    }

    if (signer) {
      // CCC has completed the external wallet connection; continue its async login flow.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void finishSignIn(signer);
    }
  }, [finishSignIn, pending, signer]);

  // If the wallet list closed and NO wallet shows up, the person probably cancelled.
  // We wait a while first, because the wallet may still be connecting.
  useEffect(() => {
    if (isOpen) {
      pickerWasOpen.current = true;
      return;
    }
    if (!pending || !pickerWasOpen.current || signer || loginStarted.current) return;

    const timer = setTimeout(() => {
      pickerWasOpen.current = false;
      needsFreshConnection.current = false;
      setPending(false);
    }, CANCEL_GRACE_MS);
    return () => clearTimeout(timer); // a wallet arrived in time: do not cancel
  }, [isOpen, pending, signer]);

  function handleClick() {
    if (pending) return;

    setError(null);
    setPending(true);

    if (!forceWalletPicker && signer) {
      void finishSignIn(signer);
      return;
    }

    if (signer) {
      needsFreshConnection.current = true;
      disconnect();
    }

    try {
      connect();
    } catch (cause) {
      needsFreshConnection.current = false;
      setPending(false);
      setError(errorMessage(cause));
    }
  }

  const statusMessage = pending
    ? isOpen
      ? "Choose a wallet in the dialog..."
      : signer
        ? "Approve the sign-in request in your wallet..."
        : "Waiting for your wallet. Check for a pop-up from it..."
    : null;

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-busy={pending}
        className={`${className} disabled:cursor-wait disabled:opacity-70`}
      >
        {pending ? "Connecting wallet..." : children}
      </button>
      {statusMessage && <p className="mt-2 text-center text-sm text-ink/70" role="status">{statusMessage}</p>}
      {error && <p className="mt-3 text-sm text-red-800" role="alert">{error}</p>}
    </div>
  );
}