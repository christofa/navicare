import Link from "next/link";
import { notFound } from "next/navigation";
import DashShell from "@/components/DashShell";
import { consultations } from "@/lib/dashData";
import { patientNav } from "@/lib/nav";

export default async function SessionReceipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const consultation = consultations.find((item) => item.id === id);
  if (!consultation) notFound();

  return (
    <DashShell nav={patientNav} active="/profile" user={{ name: "Chidi Okeke", role: "Patient" }}>
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/profile" className="text-sm font-semibold text-forest hover:underline">← Back to my reports</Link>
        <section className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10 sm:p-8">
          <p className="text-sm font-semibold text-forest">Consultation receipt</p>
          <h1 className="mt-1 font-display text-4xl font-medium text-forest">{consultation.id}</h1>
          <dl className="mt-6 divide-y divide-ink/10 text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Doctor</dt><dd className="font-semibold">{consultation.doctor}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Date</dt><dd className="font-semibold">{consultation.date}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-ink/60">Outcome</dt><dd className="font-semibold">{consultation.note}</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-mint/60 p-4 text-sm text-ink/75">This is a sample receipt. Payment and consultation records will be connected when those features are implemented.</p>
        </section>
      </div>
    </DashShell>
  );
}