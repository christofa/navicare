import Link from "next/link";
import DashShell from "@/components/DashShell";
import SellReportForm from "@/components/SellReportForm";
import { patientNav } from "@/lib/nav";
import { requireUser } from "@/lib/auth";

export const instant = false;

export default async function SellReport() {
  const user = await requireUser();

  return (
    <DashShell nav={patientNav} active="/sell" user={{ name: user.displayName, role: "Patient" }}>
      <div className="mx-auto w-full max-w-4xl">
        <Link href="/profile" className="text-sm font-semibold text-forest hover:underline">← Back to my reports</Link>
        <h1 className="mt-3 font-display text-4xl font-medium text-forest sm:text-5xl">Add a health report</h1>
        <p className="mt-2 max-w-2xl text-ink/70">Create a marketplace listing from report details. Your name and wallet are not shown to researchers.</p>

        <section className="mt-6 rounded-2xl bg-card p-5 ring-1 ring-ink/10 sm:p-7">
          <h2 className="font-display text-2xl font-medium">Report details</h2>
          <SellReportForm />
        </section>
      </div>
    </DashShell>
  );
}
