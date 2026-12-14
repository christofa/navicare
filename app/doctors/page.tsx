import Link from "next/link";
import DashShell from "@/components/DashShell";
import SporeBadge from "@/components/SporeBadge";
import { patientNav } from "@/lib/nav";
import { doctors } from "@/lib/doctors";

export default function Doctors() {
  return (
    <DashShell nav={patientNav} active="/doctors" user={{ name: "Chidi Okeke", role: "Patient" }}>
      <div className="mx-auto w-full max-w-7xl">
        <h1 className="font-display text-4xl font-medium text-forest sm:text-5xl xl:text-6xl">Choose a doctor</h1>
        <p className="mt-2 max-w-xl text-ink/70">Talk to a verified diagnostician. They will tell you which specialist you need.</p>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-card p-3 ring-1 ring-ink/10 md:flex-row">
          <input className="min-h-12 flex-1 rounded-xl bg-paper px-4 ring-1 ring-ink/15" placeholder="Search by name or specialty" aria-label="Search doctors" />
          <select className="min-h-12 rounded-xl bg-paper px-3 ring-1 ring-ink/15" aria-label="Availability">
            <option>Available today</option><option>Available tomorrow</option>
          </select>
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {doctors.map((d) => (
            <li key={d.id} className="flex min-w-0 flex-col rounded-2xl bg-card p-5 ring-1 ring-ink/10">
              <span className="grid size-20 place-items-center rounded-full bg-mint font-display text-2xl font-semibold text-forest" aria-hidden>{d.initials}</span>
              <h2 className="mt-4 font-display text-2xl font-medium">{d.name}</h2>
              <p className="text-sm text-ink/65">Diagnostician, {d.specialty}</p>
              <div className="mt-2"><SporeBadge /></div>
              <p className="mt-3 text-sm text-ink/65">{d.sessions} sessions completed</p>
              <p className="mt-3 flex items-center gap-2 border-t border-ink/10 pt-3 text-sm">
                <span className={`size-2 shrink-0 rounded-full ${d.today ? "bg-green-600" : "bg-danfo"}`} aria-hidden />
                {d.slot}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-display text-xl font-semibold">â‚¦3,000 <span className="font-body text-xs font-normal text-ink/55">20 min</span></p>
                <Link href="/chat" className="rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-dark">Start chat</Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-ink/55">Every doctor is checked by the NaviCare team. Your chats are private.</p>
      </div>
    </DashShell>
  );
}