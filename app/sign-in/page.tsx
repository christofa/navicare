"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";
import { useWallet } from "@/lib/useWallet";

type ApiResult = {
  message?: string;
  error?: string;
  ok?: boolean;
};

function messageFromError(error: unknown) {
  return error instanceof Error && error.message
    ? error.message
    : "Wallet sign-in failed. Please try again.";
}

export default function SignIn() {
  const router = useRouter();
  const { address, signer, connect, disconnect, addressError } = useWallet();
  const [busy, setBusy] = useState<"connect" | "sign-in" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleConnect() {
    setError(null);
    setBusy("connect");

    try {
      await connect();
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(null);
    }
  }

  async function handleSignIn() {
    if (!address || !signer) return;

    setError(null);
    setBusy("sign-in");

    try {
      const nonceResponse = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const nonceResult = (await nonceResponse.json()) as ApiResult;

      if (!nonceResponse.ok || !nonceResult.message) {
        throw new Error(nonceResult.error ?? "Could not start wallet sign-in.");
      }

      const signature = await signer.signMessage(nonceResult.message);

      const verifyResponse = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, message: nonceResult.message, signature }),
      });
      const verifyResult = (await verifyResponse.json()) as ApiResult;

      if (!verifyResponse.ok || !verifyResult.ok) {
        throw new Error(verifyResult.error ?? "Could not verify your wallet signature.");
      }

      router.replace("/role");
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(null);
    }
  }

  async function handleDisconnect() {
    setError(null);
    try {
      await disconnect();
    } catch (cause) {
      setError(messageFromError(cause));
    }
  }

  return (
    <div className="min-h-[calc(100dvh-2rem)] bg-forest/90">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5 text-white">
        <span className="rounded-lg bg-paper px-3 py-1.5"><Logo /></span>
        <nav className="flex gap-5 text-sm font-semibold">
          <Link href="/#how">How it works</Link>
          <Link href="/#pricing">Pricing</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-xl px-5 pb-12">
        <div className="rounded-3xl bg-paper p-6 text-center shadow-2xl md:p-10">
          <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Welcome to NaviCare</h1>
          <p className="mt-3 text-ink/75">Your wallet is your account. No email. No password.</p>

          {signer ? (
            <>
              {address ? (
                <>
                  <div className="mt-8 rounded-xl bg-card p-4 text-left ring-1 ring-forest/20">
                    <p className="text-sm font-semibold text-forest">JoyID wallet connected</p>
                    <p className="mt-1 break-all font-mono text-xs text-ink/65">{address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={busy !== null}
                    className="mt-4 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-forest text-xl font-bold text-white hover:bg-forest-dark disabled:cursor-wait disabled:opacity-70"
                  >
                    {busy === "sign-in" ? "Waiting for JoyID..." : "Sign in with JoyID"}
                  </button>
                </>
              ) : (
                <p className="mt-8 rounded-xl bg-card p-4 text-sm text-ink/70" role="status">
                  {addressError ?? "Reading your wallet address..."}
                </p>
              )}
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={busy !== null}
                className="mt-3 text-sm font-semibold text-forest underline disabled:opacity-50"
              >
                Disconnect wallet
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              disabled={busy !== null}
              className="mt-8 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-forest text-xl font-bold text-white hover:bg-forest-dark disabled:cursor-wait disabled:opacity-70"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 14h2" />
              </svg>
              {busy === "connect" ? "Opening JoyID..." : "Connect Wallet"}
            </button>
          )}

          {(error || (addressError && address)) && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-left text-sm text-red-800" role="alert">
              {error ?? addressError}
            </p>
          )}

          <p className="mt-7 text-sm text-ink/60">Available wallet</p>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-card p-3 text-left ring-1 ring-forest/30">
            <span className="grid size-10 place-items-center rounded-full bg-forest font-bold text-white" aria-hidden>J</span>
            <span className="flex-1 font-semibold">JoyID CKB wallet</span>
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">Recommended</span>
          </div>
          <p className="mt-3 text-sm text-ink/65">New to wallets? JoyID signs you in with your fingerprint or Face ID.</p>
          <p className="mt-5 text-xs text-ink/55">No email needed · Secure · You keep control</p>
          <p className="mt-5 border-t border-ink/10 pt-4 text-xs text-ink/55">
            By connecting, you agree to NaviCare&apos;s Terms of Service and Privacy Policy.
          </p>
        </div>
      </main>
    </div>
  );
}
