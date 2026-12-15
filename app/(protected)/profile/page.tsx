import Link from "next/link";
import DashShell from "@/components/DashShell";
import { patientNav } from "@/lib/nav";
import { myReports, consultations } from "@/lib/dashData";
import { listings } from "@/lib/mockData";

export default function Profile() {
  return (
    <DashShell nav={patientNav} active="/profile" user={{ name: "Chidi Okeke", role: "Patient" }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">My reports</h1>
          <p className="text-ink/70">Your profile, health records and sales in one place.</p>
        </div>
        <Link href="/sell" className="rounded-full bg-forest px-5 py-3 font-bold text-white">+ New report</Link>
      </div>

      <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-ink/10">
        <span className="grid size-16 place-items-center rounded-full bg-mint font-display text-2xl font-semibold text-forest">CO</span>
        <div className="min-w-48 flex-1">
          <p className="font-display text-2xl font-medium">Chidi Okeke</p>
          <p className="text-sm text-ink/60">Member since Dec 2026</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-lg bg-paper px-3 py-1.5 font-mono text-sm ring-1 ring-ink/15">
            ckt1q…9a2e <button className="text-xs font-bold text-forest">Copy</button>
          </p>
        </div>
        <p className="max-w-xs text-sm text-ink/65">Only you can open your records. Researchers never see your name.</p>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">My reports</h2>
          <ul className="mt-2 divide-y divide-ink/10">
            {myReports.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="font-semibold">{r.title}</p><p className="text-sm text-ink/60">Added {r.date}</p></div>
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">{r.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Past consultations</h2>
          <ul className="mt-2 divide-y divide-ink/10">
            {consultations.map((c) => (
              <li key={c.id} className="py-3">
                <Link href={`/session/${c.id}/receipt`} className="block">
                  <p className="font-semibold">{c.doctor}</p>
                  <p className="text-sm text-ink/60">{c.note} · {c.date}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">My listings</h2>
          <ul className="mt-2 divide-y divide-ink/10">
            {listings.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="font-semibold">{l.title}</p><p className="text-sm text-ink/60">{l.category} · {l.status}</p></div>
                <p className="font-display text-lg font-semibold">₦{l.price.toLocaleString("en-NG")}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Settings</h2>
          <ul className="mt-2 divide-y divide-ink/10 text-sm">
            {["Notifications (SMS and WhatsApp)", "Data and privacy", "Stop sharing all reports", "Delete my data"].map((s) => (
              <li key={s} className="flex items-center justify-between py-3">{s}<span aria-hidden>›</span></li>
            ))}
          </ul>
        </section>
      </div>
    </DashShell>
  );
}