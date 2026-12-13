import DashShell from "@/components/DashShell";
import { doctorNav } from "@/lib/nav";
import { earningsRows, weekCounts, naira } from "@/lib/dashData";

export default function Earnings() {
  const paid = earningsRows.filter((r) => r.status === "Paid").reduce((s, r) => s + r.share, 0);
  const pending = earningsRows.filter((r) => r.status === "Pending").reduce((s, r) => s + r.share, 0);
  const pendingCount = earningsRows.filter((r) => r.status === "Pending").length;
  const max = Math.max(...weekCounts.map(([, n]) => n), 1);
  return (
    <DashShell nav={doctorNav} active="/diagnostician/earnings" user={{ name: "Dr. Amina Yusuf", role: "Diagnostician" }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Your earnings</h1>
          <p className="text-ink/70">Your 70% share of each session, and when you will be paid.</p>
        </div>
        <select className="min-h-11 rounded-xl bg-card px-3 ring-1 ring-ink/15" aria-label="Period"><option>This cycle</option><option>Last month</option><option>All time</option></select>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <p className="text-sm text-ink/65">Total earned</p>
          <p className="font-display text-5xl font-semibold">{naira(paid + pending)}</p>
          <p className="mt-1 text-sm text-ink/60">{naira(paid)} already paid out</p>
        </section>
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <p className="text-sm text-ink/65">Pending payout</p>
          <p className="font-display text-5xl font-semibold">{naira(pending)}</p>
          <p className="mt-1 text-sm text-ink/60"><span className="rounded-full bg-danfo/40 px-2 py-0.5 font-semibold">{pendingCount} sessions</span> Next payout: 19 Dec 2026</p>
        </section>
      </div>

      <section className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <h2 className="font-display text-2xl font-medium">Sessions per day</h2>
        <p className="text-sm text-ink/60">Last 7 days</p>
        <ul className="mt-4 flex h-40 items-end gap-2">
          {weekCounts.map(([d, n]) => (
            <li key={d} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-sm font-semibold">{n}</span>
              <span className="w-full rounded-t-lg bg-forest" style={{ height: `${Math.max((n / max) * 100, 4)}%`, opacity: n ? 1 : 0.2 }} />
              <span className="text-xs text-ink/60">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 overflow-x-auto rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <h2 className="font-display text-2xl font-medium">Session breakdown</h2>
        <table className="mt-3 w-full min-w-[30rem] text-left text-sm">
          <thead className="text-ink/60"><tr><th className="py-2">Date</th><th>Session</th><th>Outcome</th><th>Your 70%</th><th>Status</th></tr></thead>
          <tbody>
            {earningsRows.map((r) => (
              <tr key={r.id} className="border-t border-ink/10">
                <td className="py-3">{r.date}</td><td>{r.id}</td><td>{r.outcome}</td>
                <td className="font-semibold">{naira(r.share)}</td>
                <td><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${r.status === "Paid" ? "bg-mint text-forest" : "bg-danfo/40"}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-ink/55">Shown after NaviCare&apos;s 30% fee. Payouts run every two weeks.</p>
      </section>
    </DashShell>
  );
}