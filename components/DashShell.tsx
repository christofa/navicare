import Link from "next/link";
import Logo from "./Logo";

export type NavItem = { href: string; label: string };

export default function DashShell({
  nav, active, user, children,
}: {
  nav: NavItem[];
  active: string;
  user: { name: string; role: string };
  children: React.ReactNode;
}) {
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("");

  return (
    <div className="min-h-dvh">
      <header className="bg-forest text-white">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <span className="rounded-lg bg-paper px-3 py-1"><Logo /></span>
          <div className="flex items-center gap-3 text-right text-sm">
            <div className="hidden sm:block">
              <p className="font-semibold">{user.name}</p>
              <p className="text-white/70">{user.role}</p>
            </div>
            <span className="grid size-10 place-items-center rounded-full bg-mint font-display font-semibold text-forest">{initials}</span>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Section" className="flex gap-2 overflow-x-auto border-b border-ink/10 bg-card p-3 lg:block lg:space-y-1 lg:border-b-0 lg:border-r lg:p-5">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.href === active ? "page" : undefined}
              className={`block whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold ${n.href === active ? "bg-forest text-white" : "text-ink/75 hover:bg-mint"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 p-4 sm:p-6 xl:p-8">{children}</main>
      </div>
    </div>
  );
}