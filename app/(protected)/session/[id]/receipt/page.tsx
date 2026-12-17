import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import DashShell from "@/components/DashShell";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { patientNav } from "@/lib/nav";

const naira = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const date = (value: Date) =>
  value.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });

async function ReceiptContent({ id }: { id: string }) {
  const user = await requireUser();
  const consultation = await prisma.consultation.findFirst({
    where: { id, patientId: user.id },
    include: { doctor: true },
  });

  if (!consultation) notFound();

  return (
    <DashShell nav={patientNav} active="/profile" user={{ name: user.displayName, role: user.role }}>
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/profile" className="text-sm font-semibold text-forest hover:underline">← Back to my reports</Link>
        <section className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10 sm:p-8">
          <p className="text-sm font-semibold text-forest">Consultation receipt</p>
          <h1 className="mt-1 break-all font-display text-3xl font-medium text-forest sm:text-4xl">{consultation.id}</h1>
          <dl className="mt-6 divide-y divide-ink/10 text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Doctor</dt><dd className="font-semibold">{consultation.doctor.name}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Started</dt><dd className="font-semibold">{date(consultation.startedAt)}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Status</dt><dd className="font-semibold capitalize">{consultation.status}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Outcome</dt><dd className="font-semibold">{consultation.settleReason ?? "Not settled"}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Charged</dt><dd className="font-semibold">{consultation.chargedKobo === null ? "Pending" : naira(consultation.chargedKobo)}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Refunded</dt><dd className="font-semibold">{consultation.refundedKobo === null ? "Pending" : naira(consultation.refundedKobo)}</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-mint/60 p-4 text-sm text-ink/75">
            This receipt reflects the consultation record. Payment processing is currently in demo mode.
          </p>
        </section>
      </div>
    </DashShell>
  );
}

export default async function SessionReceipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="rounded-2xl bg-card p-6 text-ink/70">Loading receipt…</p>}>
      <ReceiptContent id={id} />
    </Suspense>
  );
}
