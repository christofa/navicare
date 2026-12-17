import { Suspense } from "react";
import Link from "next/link";
import DashShell from "@/components/DashShell";
import CopyWalletButton from "@/components/CopyWalletButton";
import { patientNav } from "@/lib/nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// This page waits for the signed-in user's session and private database records.
// Allow that request-time work on navigation instead of validating it as instant.
export const instant = false;

const naira = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const date = (value: Date) =>
  value.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "NM";

async function ProfileContent() {
  const user = await requireUser();
  const [reportResult, consultationResult] = await Promise.allSettled([
    prisma.report.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.consultation.findMany({
      where: { patientId: user.id, status: "ended" },
      include: { doctor: true },
      orderBy: { endedAt: "desc" },
    }),
  ]);

  const reports = reportResult.status === "fulfilled" ? reportResult.value : null;
  const consultations = consultationResult.status === "fulfilled" ? consultationResult.value : null;

  if (reportResult.status === "rejected") console.error("Could not load profile reports:", reportResult.reason);
  if (consultationResult.status === "rejected") console.error("Could not load profile consultations:", consultationResult.reason);

  const listings = reports?.filter((report) =>
    report.priceKobo !== null && !["private", "draft"].includes(report.status.toLowerCase()),
  ) ?? null;
  const role = user.role ? user.role[0].toUpperCase() + user.role.slice(1) : "Patient";

  return (
    <DashShell nav={patientNav} active="/profile" user={{ name: user.displayName, role }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">My reports</h1>
          <p className="text-ink/70">Your profile, health records and listings in one place.</p>
        </div>
        <Link href="/sell" className="rounded-full bg-forest px-5 py-3 font-bold text-white">+ New report</Link>
      </div>

      <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <span className="grid size-16 place-items-center rounded-full bg-mint font-display text-2xl font-semibold text-forest" aria-hidden>
          {initials(user.displayName)}
        </span>
        <div className="min-w-48 flex-1">
          <p className="font-display text-2xl font-medium">{user.displayName}</p>
          <p className="text-sm text-ink/60">Member since {date(user.createdAt)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="rounded-lg bg-paper px-3 py-1.5 font-mono text-sm ring-1 ring-ink/15">
              {user.walletAddress.slice(0, 10)}…{user.walletAddress.slice(-6)}
            </p>
            <CopyWalletButton address={user.walletAddress} />
          </div>
        </div>
        <p className="max-w-xs text-sm text-ink/65">Your reports and consultations are linked to this wallet account.</p>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">My reports</h2>
          {reports === null ? (
            <p role="alert" className="mt-3 text-sm text-alert">Your reports could not be loaded. Please try again.</p>
          ) : reports.length === 0 ? (
            <p className="mt-3 text-sm text-ink/60">You have not added any reports yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-ink/10">
              {reports.map((report) => (
                <li key={report.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{report.title}</p>
                    <p className="text-sm text-ink/60">{report.category} · Added {date(report.createdAt)}</p>
                  </div>
                  <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">{report.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Past consultations</h2>
          {consultations === null ? (
            <p role="alert" className="mt-3 text-sm text-alert">Your consultations could not be loaded. Please try again.</p>
          ) : consultations.length === 0 ? (
            <p className="mt-3 text-sm text-ink/60">You do not have any completed consultations yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-ink/10">
              {consultations.map((consultation) => (
                <li key={consultation.id} className="py-3">
                  <Link href={`/session/${consultation.id}/receipt`} className="block">
                    <p className="font-semibold">{consultation.doctor.name}</p>
                    <p className="text-sm text-ink/60">
                      {consultation.settleReason ?? "Consultation completed"} · {date(consultation.endedAt ?? consultation.startedAt)}
                    </p>
                    {consultation.chargedKobo !== null && (
                      <p className="mt-1 text-sm text-ink/70">Charged {naira(consultation.chargedKobo)}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">My listings</h2>
          {listings === null ? (
            <p role="alert" className="mt-3 text-sm text-alert">Your listings could not be loaded. Please try again.</p>
          ) : listings.length === 0 ? (
            <p className="mt-3 text-sm text-ink/60">You do not have any priced reports listed yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-ink/10">
              {listings.map((listing) => (
                <li key={listing.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{listing.title}</p>
                    <p className="text-sm text-ink/60">{listing.category} · {listing.status}</p>
                  </div>
                  <p className="font-display text-lg font-semibold">{naira(listing.priceKobo!)}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-ink/50">Listings are based on reports with a price and a non-private status.</p>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Account</h2>
          <dl className="mt-2 divide-y divide-ink/10 text-sm">
            <div className="flex justify-between gap-3 py-3"><dt className="text-ink/60">Role</dt><dd className="font-semibold">{role}</dd></div>
            <div className="flex justify-between gap-3 py-3"><dt className="text-ink/60">Wallet</dt><dd className="font-mono">{user.walletAddress.slice(0, 10)}…{user.walletAddress.slice(-6)}</dd></div>
            <div className="flex justify-between gap-3 py-3"><dt className="text-ink/60">Account created</dt><dd className="font-semibold">{date(user.createdAt)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-ink/50">Notification preferences and sharing controls are not stored in your account yet.</p>
        </section>
      </div>
    </DashShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="rounded-2xl bg-card p-6 text-ink/70">Loading your profile…</p>}>
      <ProfileContent />
    </Suspense>
  );
}
