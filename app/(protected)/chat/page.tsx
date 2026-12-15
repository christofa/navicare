import Link from "next/link";
import DashShell from "@/components/DashShell";
import SporeBadge from "@/components/SporeBadge";
import { patientNav } from "@/lib/nav";

const messages = [
  { from: "doc", t: "14:02", text: "Hello Chidi, thank you for joining. I have read your intake. How long has the chest tightness lasted?" },
  { from: "me", t: "14:04", text: "About 3 days. It stays in the middle of my chest and stops when I rest." },
  { from: "doc", t: "14:05", text: "Thank you. Does it spread to your left arm or jaw?" },
  { from: "me", t: "14:07", text: "No, it does not spread." },
];

export default function Chat() {
  return (
    <DashShell nav={patientNav} active="/chat" user={{ name: "Chidi Okeke", role: "Patient" }}>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="flex flex-col rounded-2xl bg-card ring-1 ring-ink/10">
          <header className="flex flex-wrap items-center gap-3 rounded-t-2xl bg-forest p-4 text-white">
            <span className="grid size-12 place-items-center rounded-full bg-mint font-display text-lg font-semibold text-forest">AY</span>
            <div className="flex-1"><p className="font-display text-xl">Dr. Amina Yusuf</p><p className="text-sm text-white/75">Internal Medicine</p></div>
            <SporeBadge />
          </header>
          <ol className="flex-1 space-y-3 p-4">
            {messages.map((m, i) => (
              <li key={i} className={m.from === "me" ? "flex justify-end" : "flex"}>
                <p className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.from === "me" ? "rounded-br-sm ring-2 ring-forest/40" : "rounded-bl-sm bg-mint"}`}>
                  {m.text} <span className="ml-2 text-xs text-ink/50">{m.t}</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="mx-4 rounded-lg bg-mint/60 px-3 py-2 text-xs font-semibold text-forest">Payment channel open · ₦3,000 held for this session</p>
          <div className="flex gap-2 p-4">
            <input className="min-h-12 flex-1 rounded-xl bg-paper px-4 ring-1 ring-ink/20" placeholder="Type your message" aria-label="Message" />
            <button className="min-h-12 rounded-xl bg-forest px-5 font-bold text-white">Send</button>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-medium">Session</h2>
              <span className="rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">14:32 left</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-ink/10"><div className="h-2 w-[27%] rounded-full bg-forest" /></div>
            <p className="mt-1 text-xs text-ink/55">20-minute session</p>
            <h3 className="mt-5 font-display text-xl font-medium">Notes so far</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/80">
              <li>Chest tightness for 3 days, eases with rest</li>
              <li>No spread to arm or jaw</li>
              <li>The doctor will recommend the right specialist</li>
            </ul>
          </section>
          <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
            <p className="text-sm text-ink/70">Ending now costs <strong>₦1,500</strong>. After 6 minutes it costs ₦3,000.</p>
            <button className="mt-3 min-h-12 w-full rounded-xl font-bold text-alert ring-2 ring-alert/50">End chat</button>
            <Link href="tel:112" className="mt-3 block rounded-xl bg-alert/10 p-3 text-center text-sm font-semibold text-alert">Emergency? Call 112</Link>
          </section>
        </aside>
      </div>
    </DashShell>
  );
}