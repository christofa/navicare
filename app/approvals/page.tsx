import DashShell from "@/components/DashShell";
import { adminNav } from "@/lib/nav";
import { applicants } from "@/lib/dashData";

export default function Approvals() {
  const sel = applicants[0];
  return (
    <DashShell nav={adminNav} active="/admin/approvals" user={{ name: "Admin", role: "NaviCare team" }}>
      <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Verifications</h1>
      <p className="text-ink/70">Review applications, issue Spore DOB badges, and revoke them if needed.</p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {[["Diagnosticians verified", "4"], ["Researchers verified", "2"], ["Pending review", String(applicants.length)]].map(([k, v]) => (
          <li key={k} className="rounded-2xl bg-card p-4 ring-1 ring-ink/10">
            <p className="text-sm text-ink/65">{k}</p><p className="font-display text-4xl font-semibold">{v}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Pending verifications</h2>
          <ul className="mt-3 divide-y divide-ink/10">
            {applicants.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-4">
                <span className="grid size-11 place-items-center rounded-full bg-mint font-display font-semibold text-forest">{a.initials}</span>
                <div className="min-w-40 flex-1">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm text-ink/60">{a.role}, {a.detail} · {a.wallet}</p>
                  <p className="text-xs text-ink/50">Submitted {a.submitted}</p>
                </div>
                <button className="min-h-11 rounded-xl bg-forest px-4 font-bold text-white">Approve</button>
                <button className="min-h-11 rounded-xl px-4 font-bold ring-1 ring-ink/25">Reject</button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="rounded-2xl bg-card p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium">Applicant details</h2>
          <p className="text-sm text-ink/60">Selected: {sel.name}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div><dt className="text-ink/60">Specialty</dt><dd className="font-semibold">{sel.detail}</dd></div>
            <div><dt className="text-ink/60">Licence ID</dt><dd className="font-semibold">{sel.licence}</dd></div>
            <div><dt className="text-ink/60">Expires</dt><dd className="font-semibold">{sel.expires}</dd></div>
            <div><dt className="text-ink/60">Documents</dt><dd className="font-semibold">Licence.pdf, Government ID</dd></div>
          </dl>
          <div className="mt-5 space-y-2">
            <button className="min-h-12 w-full rounded-xl bg-forest font-bold text-white">Approve and issue badge</button>
            <button className="min-h-12 w-full rounded-xl font-bold text-alert ring-1 ring-alert/40">Revoke badge</button>
          </div>
          <p className="mt-3 text-xs text-ink/55">Revoking removes the badge from matching straight away and is logged.</p>
        </aside>
      </div>
    </DashShell>
  );
}