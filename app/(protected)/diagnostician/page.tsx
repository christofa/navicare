import Link from "next/link";
import DashShell from "@/components/DashShell";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { doctorNav } from "@/lib/nav";

const naira = (kobo: number | null) => (kobo === null ? "…" : "₦" + (kobo / 100).toLocaleString("en-NG"));

// The doctor's inbox: every consultation sent to the doctor linked to this wallet.
export default async function DoctorHome() {
  const user = await requireUser();
  const doctor = await prisma.doctor.findFirst({ where: { walletAddress: user.walletAddress } });

  if (!doctor) {
    return (
      <DashShell nav={doctorNav} active="/diagnostician" user={{ name: user.displayName, role: "Not a doctor yet" }}>
        <h1 className="font-display text-4xl font-medium text-forest">Consultations</h1>
        <p className="mt-3 rounded-2xl bg-card p-6 ring-1 ring-ink/10">
          This wallet is not linked to a doctor profile yet. Apply through <Link href="/verify" className="font-bold text-forest underline">Verification</Link>.
        </p>
      </DashShell>
    );
  }

  const consultations = await prisma.consultation.findMany({
    where: { doctorId: doctor.id },
    orderBy: { startedAt: "desc" },
  });

  return (
    <DashShell nav={doctorNav} active="/diagnostician" user={{ name: doctor.name, role: "Diagnostician" }}>
      <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Consultations</h1>
      <p className="text-ink/70">Open a session to reply to the patient.</p>
      {consultations.length === 0 && <p className="mt-6 rounded-2xl bg-card p-6 text-ink/70 ring-1 ring-ink/10">No consultations yet.</p>}
      <ul className="mt-6 space-y-3">
        {consultations.map((c) => (
          <li key={c.id}>
            <Link href={`/chat?c=${c.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-card p-4 ring-1 ring-ink/10 hover:bg-mint">
              <div>
                <p className="font-semibold">Patient (private)</p>
                <p className="text-sm text-ink/60">{c.startedAt.toLocaleString("en-NG")}</p>
              </div>
              {c.status === "ended" ? (
                <span className="text-sm text-ink/70">Ended · you earned <strong>{naira(c.doctorShareKobo)}</strong></span>
              ) : (
                <span className="rounded-full bg-danfo/40 px-3 py-1 text-sm font-bold">Open now</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </DashShell>
  );
}