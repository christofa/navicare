import DashShell from "@/components/DashShell";
import { patientNav, researcherNav } from "@/lib/nav";
import { categories, naira } from "@/lib/dashData";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MarketplacePurchaseButton from "@/components/MarketplacePurchaseButton";

export const instant = false;

const dateLabel = (value: Date) => value.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

export default async function Marketplace({ searchParams }: { searchParams: Promise<{ listed?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const canPurchase = ["researcher", "admin"].includes(user.role.toLowerCase());
  const nav = canPurchase ? researcherNav : [...patientNav, { href: "/marketplace", label: "Marketplace" }];

  const reports = await prisma.report.findMany({
    where: { status: "listed", priceKobo: { not: null } },
    select: { id: true, ownerId: true, title: true, category: true, description: true, sha256: true, priceKobo: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashShell nav={nav} active="/marketplace" user={{ name: user.displayName, role: user.role }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Marketplace</h1>
        <span className="rounded-full px-4 py-2 text-sm font-semibold text-forest ring-1 ring-forest/40">Purchases by researchers only</span>
      </div>
      {params.listed === "1" && <p role="status" className="mt-4 rounded-xl bg-mint/60 p-4 text-sm font-semibold text-forest">Your report is now listed in the marketplace.</p>}
      <p className="mt-2 max-w-2xl text-ink/70">Patient listings show only the report title, category, summary, integrity hash and price. The source file is not stored by this demo.</p>
      <p className="mt-2 max-w-2xl text-xs text-ink/60">Fiber testnet payment amounts are configured separately from the displayed naira listing prices; they are not an exchange conversion.</p>

      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <input className="min-h-12 flex-1 rounded-xl bg-card px-4 ring-1 ring-ink/15" placeholder="Search reports, conditions, biomarkers" aria-label="Search" />
        <select className="min-h-12 rounded-xl bg-card px-3 ring-1 ring-ink/15" aria-label="Sort"><option>Sort: Latest</option><option>Price: low to high</option></select>
      </div>
      <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {categories.map((category, index) => (
          <li key={category}><button className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${index === 0 ? "bg-forest text-white" : "bg-card ring-1 ring-ink/15"}`}>{category}</button></li>
        ))}
      </ul>

      {reports.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-card p-6 text-ink/70">There are no patient reports listed yet.</p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reports.map((report) => (
            <li key={report.id} className="flex flex-col rounded-2xl bg-card p-5 ring-1 ring-ink/10">
              <p className="w-fit rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">{report.category} · Patient listing</p>
              <h2 className="mt-3 font-display text-2xl font-medium">{report.title}</h2>
              <p className="mt-1 flex-1 text-sm text-ink/70">{report.description}</p>
              <p className="mt-3 break-all font-mono text-xs text-ink/55">sha256: {report.sha256 || "not provided"} · Listed {dateLabel(report.createdAt)}</p>
              <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3">
                <p className="font-display text-2xl font-semibold">{naira(Math.round((report.priceKobo ?? 0) / 100))}</p>
                {report.ownerId === user.id ? (
                  <p className="text-sm font-semibold text-ink/55">Your listing</p>
                ) : canPurchase ? (
                  <MarketplacePurchaseButton listingId={report.id} />
                ) : (
                  <p className="text-right text-xs text-ink/55">Researcher account required to purchase</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashShell>
  );
}
