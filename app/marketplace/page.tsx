import DashShell from "@/components/DashShell";
import { researcherNav } from "@/lib/nav";
import { marketReports, categories, naira } from "@/lib/dashData";

export default function Marketplace() {
  return (
    <DashShell nav={researcherNav} active="/marketplace" user={{ name: "Aisha Danjuma", role: "Researcher" }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Marketplace</h1>
        <span className="rounded-full px-4 py-2 text-sm font-semibold text-forest ring-1 ring-forest/40">Verified researchers only</span>
      </div>
      <p className="mt-2 max-w-2xl text-ink/70">Anonymised health reports shared by patients with their consent. Names and contact details are never shown.</p>

      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <input className="min-h-12 flex-1 rounded-xl bg-card px-4 ring-1 ring-ink/15" placeholder="Search reports, conditions, biomarkers" aria-label="Search" />
        <select className="min-h-12 rounded-xl bg-card px-3 ring-1 ring-ink/15" aria-label="Sort"><option>Sort: Latest</option><option>Price: low to high</option></select>
      </div>
      <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {categories.map((c, i) => (
          <li key={c}><button className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${i === 0 ? "bg-forest text-white" : "bg-card ring-1 ring-ink/15"}`}>{c}</button></li>
        ))}
      </ul>

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {marketReports.map((r) => (
          <li key={r.n} className="flex flex-col rounded-2xl bg-card p-5 ring-1 ring-ink/10">
            <p className="w-fit rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">{r.cat} · Anonymised</p>
            <h2 className="mt-3 font-display text-2xl font-medium">{r.title} <span className="text-base text-ink/55">#{r.n}</span></h2>
            <p className="mt-1 flex-1 text-sm text-ink/70">{r.desc}</p>
            <p className="mt-3 font-mono text-xs text-ink/55">sha256: {r.hash} · Updated {r.updated}</p>
            <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3">
              <p className="font-display text-2xl font-semibold">{naira(r.price)} <span className="font-body text-xs font-normal text-ink/55">{r.ckb.toLocaleString()} CKB</span></p>
              <button className="rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-white">View</button>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm text-ink/55">Showing 6 of 28 results</p>
    </DashShell>
  );
}