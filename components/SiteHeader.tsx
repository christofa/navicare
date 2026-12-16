import Link from "next/link";
import Logo from "./Logo";

const links: [string, string][] = [
  ["How it works", "/#how"],
  ["Doctors", "/doctors"],
  ["Hospitals", "/referral"],
  ["Pricing", "/#pricing"],
];

export default function SiteHeader({ cta = true }: { cta?: boolean }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
      <Logo />
      <nav className="hidden gap-8 text-sm font-semibold text-forest md:flex" aria-label="Main">
        {links.map(([label, href]) => (
          <Link key={label} href={href} className="hover:underline">{label}</Link>
        ))}
      </nav>
      {cta && (
        <Link href="/sign-in" className="rounded-full bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-forest-dark">
          Connect Wallet
        </Link>
      )}
    </header>
  );
}
