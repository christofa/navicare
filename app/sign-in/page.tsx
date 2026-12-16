import Link from "next/link";
import Logo from "@/components/Logo";
import WalletActionButton from "@/components/WalletActionButton";

export default function SignIn() {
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

          <WalletActionButton
            href="/role"
            forceWalletPicker
            className="mt-8 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-forest text-xl font-bold text-white hover:bg-forest-dark"
          >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 14h2" />
              </svg>
            Connect Wallet
          </WalletActionButton>

          <p className="mt-7 text-sm text-ink/60">Recommended wallet</p>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-card p-3 text-left ring-1 ring-forest/30">
            <span className="grid size-10 place-items-center rounded-full bg-forest font-bold text-white" aria-hidden>J</span>
            <span className="flex-1 font-semibold">JoyID CKB wallet</span>
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">Recommended</span>
          </div>
          <p className="mt-3 text-sm text-ink/65">
            JoyID is recommended. You can also connect other CKB-compatible wallets, including MetaMask.
          </p>
          <p className="mt-5 text-xs text-ink/55">No email needed · Secure · You keep control</p>
          <p className="mt-5 border-t border-ink/10 pt-4 text-xs text-ink/55">
            By connecting, you agree to NaviCare&apos;s Terms of Service and Privacy Policy.
          </p>
        </div>
      </main>
    </div>
  );
}
