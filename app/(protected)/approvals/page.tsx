import { Suspense } from "react";
import DashShell from "@/components/DashShell";
import ApproveDoctorButton from "@/components/ApproveDoctorButton";
import { adminNav } from "@/lib/nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

async function ApprovalContent() {
  const user = await requireUser();

  if (user.role !== "admin") {
    return (
      <DashShell nav={[]} active="/approvals" user={{ name: user.displayName, role: user.role }}>
        <h1 className="font-display text-4xl font-medium text-forest">Admin access required</h1>
        <p className="mt-3 max-w-xl rounded-2xl bg-card p-5 text-ink/70 ring-1 ring-ink/10">
          This wallet is not configured as an admin. Sign in with your admin wallet or configure it using
          <code className="mx-1 rounded bg-paper px-1.5 py-0.5">bun scripts/set-admin.ts &lt;wallet-address&gt;</code>.
        </p>
      </DashShell>
    );
  }

  const [pendingDoctors, verifiedCount] = await Promise.all([
    prisma.doctor.findMany({
      where: { verified: false },
      orderBy: { name: "asc" },
    }),
    prisma.doctor.count({ where: { verified: true } }),
  ]);

  return (
    <DashShell nav={adminNav} active="/approvals" user={{ name: user.displayName, role: "Admin" }}>
      <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Doctor approvals</h1>
      <p className="text-ink/70">Review pending doctor profiles and approve the ones that are ready to appear in search.</p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          ["Verified doctors", String(verifiedCount)],
          ["Pending review", String(pendingDoctors.length)],
        ].map(([label, value]) => (
          <li key={label} className="rounded-2xl bg-card p-4 ring-1 ring-ink/10">
            <p className="text-sm text-ink/65">{label}</p>
            <p className="font-display text-4xl font-semibold">{value}</p>
          </li>
        ))}
      </ul>

      <section className="mt-6 rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <h2 className="font-display text-2xl font-medium">Pending doctor profiles</h2>
        {pendingDoctors.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">There are no doctor profiles waiting for approval.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/10">
            {pendingDoctors.map((doctor) => (
              <li key={doctor.id} className="flex flex-wrap items-center gap-3 py-4">
                <span className="grid size-11 place-items-center rounded-full bg-mint font-display font-semibold text-forest" aria-hidden>
                  {doctor.initials}
                </span>
                <div className="min-w-40 flex-1">
                  <p className="font-semibold">{doctor.name}</p>
                  <p className="text-sm text-ink/60">{doctor.specialty}</p>
                  <p className="text-xs text-ink/50">
                    {doctor.walletAddress
                      ? `${doctor.walletAddress.slice(0, 10)}…${doctor.walletAddress.slice(-6)}`
                      : "No wallet linked"}
                  </p>
                </div>
                <ApproveDoctorButton doctorId={doctor.id} />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-ink/50">
          Doctor profiles use the verified flag in the database. License documents are not stored in the current schema.
        </p>
      </section>
    </DashShell>
  );
}

export default function ApprovalsPage() {
  return (
    <Suspense fallback={<p className="rounded-2xl bg-card p-6 text-ink/70">Loading approvals…</p>}>
      <ApprovalContent />
    </Suspense>
  );
}
