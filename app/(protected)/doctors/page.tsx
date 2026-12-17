import { Suspense } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SporeBadge from "@/components/SporeBadge";
import { prisma } from "@/lib/prisma";

// This page runs on the server. The search box is a plain HTML form that reloads the page
// with ?q=cardio in the address, so it needs no extra JavaScript and is fast on slow phones.
async function DoctorResults({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim();

  // Only verified doctors. "contains" matches part of the name or specialty.
  let doctors;
  try {
    doctors = await prisma.doctor.findMany({
      where: {
        verified: true,
        ...(term ? { OR: [{ name: { contains: term } }, { specialty: { contains: term } }] } : {}),
      },
      orderBy: [{ availableToday: "desc" }, { name: "asc" }],
    });
  } catch (error) {
    console.error("Could not load doctors:", error);
    return (
      <p role="alert" className="mt-6 rounded-2xl bg-alert/10 p-6 text-alert">
        Doctors are temporarily unavailable because the database could not be reached. Please try again in a moment.
      </p>
    );
  }

  return (
    <>
        <form action="/doctors" className="mt-6 flex gap-3 rounded-2xl bg-card p-3 ring-1 ring-ink/10">
          <input
            name="q" defaultValue={q} aria-label="Search doctors"
            placeholder="Search by name or specialty, for example cardiology"
            className="min-h-12 flex-1 rounded-xl bg-paper px-4 ring-1 ring-ink/15"
          />
          <button className="min-h-12 rounded-xl bg-forest px-6 font-bold text-white">Search</button>
        </form>

        <p className="mt-4 text-sm text-ink/60">{doctors.length} doctor{doctors.length === 1 ? "" : "s"} found</p>

        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((d) => (
            <li key={d.id} className="flex flex-col rounded-2xl bg-card p-5 ring-1 ring-ink/10">
              <span className="grid size-20 place-items-center rounded-full bg-mint font-display text-2xl font-semibold text-forest" aria-hidden>{d.initials}</span>
              <h2 className="mt-4 font-display text-2xl font-medium">{d.name}</h2>
              <p className="text-sm text-ink/65">Diagnostician, {d.specialty}</p>
              <div className="mt-2"><SporeBadge /></div>
              <p className="mt-3 text-sm text-ink/65">{d.sessions} sessions completed</p>
              <p className="mt-3 flex items-center gap-2 border-t border-ink/10 pt-3 text-sm">
                <span className={`size-2 rounded-full ${d.availableToday ? "bg-green-600" : "bg-danfo"}`} aria-hidden />
                {d.slot}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <p className="font-display text-xl font-semibold">₦3,000 <span className="font-body text-xs font-normal text-ink/55">20 min</span></p>
                <Link href={`/chat?doctor=${d.id}`} className="rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-dark">Start chat</Link>
              </div>
            </li>
          ))}
        </ul>
        {doctors.length === 0 && (
          <p className="mt-6 rounded-2xl bg-card p-6 text-center text-ink/70">
            {term ? <>No doctors match &ldquo;{term}&rdquo;. Try a different word.</> : "No doctors yet."}
          </p>
        )}
    </>
  );
}

export default function Doctors({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto max-w-6xl px-5 pb-12">
        <h1 className="font-display text-5xl font-medium text-forest md:text-6xl">Choose a doctor</h1>
        <p className="mt-2 max-w-xl text-ink/70">Talk to a verified diagnostician. They will tell you which specialist you need.</p>
        <Suspense fallback={<p className="mt-6 rounded-2xl bg-card p-6 text-ink/70">Loading doctors…</p>}>
          <DoctorResults searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
