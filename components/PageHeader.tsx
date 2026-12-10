"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/chat", label: "Chat", d: "M4 5h16v11H9l-5 4V5z" },
  { href: "/referral", label: "Hospitals", d: "M5 21V8l7-4 7 4v13M9 21v-6h6v6M12 8v3M10.5 9.5h3" },
  { href: "/records", label: "Records", d: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" },
  { href: "/my-listings", label: "My sales", d: "M4 19V9m6 10V5m6 14v-7m4 7H2" },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white/95 backdrop-blur" aria-label="Main">
      <ul className="mx-auto flex max-w-xl">
        {items.map((i) => {
          const on = path.startsWith(i.href);
          return (
            <li key={i.href} className="flex-1">
              <Link
                href={i.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${on ? "text-forest" : "text-ink/55"}`}
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={i.d} />
                </svg>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}