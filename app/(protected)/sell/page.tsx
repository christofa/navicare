import Link from "next/link";
import DashShell from "@/components/DashShell";
import { patientNav } from "@/lib/nav";

export default function SellReport() {
  return (
    <DashShell nav={patientNav} active="/sell" user={{ name: "Chidi Okeke", role: "Patient" }}>
      <div className="mx-auto w-full max-w-4xl">
        <Link href="/profile" className="text-sm font-semibold text-forest hover:underline">← Back to my reports</Link>
        <h1 className="mt-3 font-display text-4xl font-medium text-forest sm:text-5xl">Add a health report</h1>
        <p className="mt-2 max-w-2xl text-ink/70">Choose a report and review how it will be shared before listing it for researchers.</p>

        <section className="mt-6 rounded-2xl bg-card p-5 ring-1 ring-ink/10 sm:p-7">
          <h2 className="font-display text-2xl font-medium">Report details</h2>
          <label className="mt-5 block text-sm font-semibold">
            Report name
            <input className="mt-1 min-h-12 w-full rounded-xl bg-paper px-4 font-normal ring-1 ring-ink/15" placeholder="For example, blood panel" />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Category
            <select className="mt-1 min-h-12 w-full rounded-xl bg-paper px-3 font-normal ring-1 ring-ink/15">
              <option>Choose a category</option><option>Cardiovascular</option><option>Metabolic</option><option>Neurology</option><option>Oncology</option><option>Respiratory</option>
            </select>
          </label>
          <label className="mt-4 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-forest/30 bg-paper px-4 py-6 text-center">
            <span className="font-semibold text-forest">Choose a report file</span>
            <span className="mt-1 text-sm text-ink/60">PDF, JPG or PNG · Maximum 10 MB</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" />
          </label>
          <div className="mt-5 rounded-xl bg-mint/60 p-4 text-sm text-ink/75">
            Your name and contact details are removed before a report appears in the marketplace. You can review the listing before it is shared.
          </div>
          <button type="button" className="mt-5 min-h-12 w-full rounded-xl bg-forest px-5 font-bold text-white sm:w-auto">Continue to review</button>
        </section>
      </div>
    </DashShell>
  );
}
