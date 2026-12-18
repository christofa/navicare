import { Suspense } from "react";
import Link from "next/link";
import DashShell from "@/components/DashShell";
import { doctorNav } from "@/lib/nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

type Period = "month" | "previous" | "all";

const naira = (kobo: number) =>
  `\u20A6${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const dateLabel = (value: Date) =>
  value.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });

function periodBounds(period: Period, now: Date) {
  if (period === "all") return null;

  const start = period === "month"
    ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const end = period === "month"
    ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  return { gte: start, lt: end };
}

async function EarningsContent({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const user = await requireUser();
  const { period: requestedPeriod } = await searchParams;
  const period: Period = requestedPeriod === "previous" || requestedPeriod === "all" ? requestedPeriod : "month";
  const now = new Date();
  const doctor = await prisma.doctor.findUnique({ where: { walletAddress: user.walletAddress } });

  if (!doctor) {
    return (
      <DashShell nav={doctorNav} active="/earnings" user={{ name: user.displayName, role: "Diagnostician" }}>
        <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Your earnings</h1>
        <p className="mt-3 rounded-2xl bg-card p-6 text-ink/70 ring-1 ring-ink/10">
          This wallet is not linked to a doctor profile yet. <Link href="/verify" className="font-bold text-forest underline">Register as a doctor</Link> first.
        </p>
      </DashShell>
    );
  }

  const bounds = periodBounds(period, now);
  const [sessions, recentSessions] = await Promise.all([
    prisma.consultation.findMany({
      where: {
        doctorId: doctor.id,
        status: "ended",
        doctorShareKobo: { not: null },
        ...(bounds ? { endedAt: bounds } : {}),
      },
      orderBy: { endedAt: "desc" },
      select: {
        id: true,
        endedAt: true,
        startedAt: true,
        settleReason: true,
        doctorShareKobo: true,
        doctorPaid: true,
      },
    }),
    prisma.consultation.findMany({
      where: {
        doctorId: doctor.id,
        status: "ended",
        endedAt: { gte: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6)) },
      },
      select: { endedAt: true },
    }),
  ]);

  const totalEarned = sessions.reduce((sum, session) => sum + (session.doctorShareKobo ?? 0), 0);
  const paid = sessions.reduce((sum, session) => sum + (session.doctorPaid ? session.doctorShareKobo ?? 0 : 0), 0);
  const pending = totalEarned - paid;
  const pendingCount = sessions.filter((session) => !session.doctorPaid).length;

  const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
  const weekCounts = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart);
    day.setUTCDate(weekStart.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    const count = recentSessions.filter((session) => session.endedAt?.toISOString().slice(0, 10) === key).length;
    const label = day.toLocaleDateString("en-NG", { weekday: "short", timeZone: "UTC" });
    return { key, label, count };
  });
  const maxCount = Math.max(...weekCounts.map((day) => day.count), 1);

  return (
    <DashShell nav={doctorNav} active="/earnings" user={{ name: doctor.name, role: "Diagnostician" }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Your earnings</h1>
          <p className="text-ink/70">Your recorded share from completed consultations.</p>
        </div>
        <form action="/earnings" className="flex items-center gap-2">
          <label htmlFor="earnings-period" className="sr-only">Earnings period</label>
          <select id="earnings-period" name="period" defaultValue={period} className="min-h-11 rounded-xl bg-card px-3 ring-1 ring-ink/15">
            <option value="month">This month</option>
            <option value="previous">Last month</option>
            <option value="all">All time</option>
          </select>
          <button className="min-h-11 rounded-xl bg-forest px-4 text-sm font-bold text-white">Apply</button>
        </form>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <p className="text-sm text-ink/65">Total earned</p>
          <p className="font-display text-5xl font-semibold">{naira(totalEarned)}</p>
          <p className="mt-1 text-sm text-ink/60">{naira(paid)} marked as paid</p>
        </section>
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <p className="text-sm text-ink/65">Pending payout</p>
          <p className="font-display text-5xl font-semibold">{naira(pending)}</p>
          <p className="mt-1 text-sm text-ink/60">
            <span className="rounded-full bg-danfo/40 px-2 py-0.5 font-semibold">{pendingCount} sessions</span>
          </p>
        </section>
      </div>

      <section className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <h2 className="font-display text-2xl font-medium">Completed consultations per day</h2>
        <p className="text-sm text-ink/60">Last 7 days</p>
        <ul className="mt-4 flex h-40 items-end gap-2">
          {weekCounts.map((day) => (
            <li key={day.key} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-sm font-semibold">{day.count}</span>
              <span className="w-full rounded-t-lg bg-forest" style={{ height: `${Math.max((day.count / maxCount) * 100, 4)}%`, opacity: day.count ? 1 : 0.2 }} />
              <span className="text-xs text-ink/60">{day.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 overflow-x-auto rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <h2 className="font-display text-2xl font-medium">Session breakdown</h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No completed consultations with earnings in this period.</p>
        ) : (
          <table className="mt-3 w-full min-w-[36rem] text-left text-sm">
            <thead className="text-ink/60"><tr><th className="py-2">Date</th><th>Session</th><th>Outcome</th><th>Your share</th><th>Status</th></tr></thead>
            <tbody>
              {sessions.map((session) => {
                const status = session.doctorPaid ? "Paid" : "Pending";
                return (
                  <tr key={session.id} className="border-t border-ink/10">
                    <td className="py-3">{dateLabel(session.endedAt ?? session.startedAt)}</td>
                    <td className="font-mono text-xs">{session.id}</td>
                    <td>{session.settleReason ?? "Consultation completed"}</td>
                    <td className="font-semibold">{naira(session.doctorShareKobo ?? 0)}</td>
                    <td><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${session.doctorPaid ? "bg-mint text-forest" : "bg-danfo/40"}`}>{status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <p className="mt-3 text-xs text-ink/55">Earnings come from saved consultation settlements. Payment transfers are still in demo mode.</p>
      </section>
    </DashShell>
  );
}

export default function Earnings({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  return (
    <Suspense fallback={<p className="rounded-2xl bg-card p-6 text-ink/70">Loading earnings…</p>}>
      <EarningsContent searchParams={searchParams} />
    </Suspense>
  );
}
