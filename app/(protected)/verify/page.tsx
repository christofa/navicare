import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import DoctorApplicationForm from "@/components/DoctorApplicationForm";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

async function VerificationContent() {
  const user = await requireUser();
  const doctor = await prisma.doctor.findUnique({ where: { walletAddress: user.walletAddress } });
  if (doctor?.verified) redirect("/diagnostician");

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Logo />
        <Link href="/role" className="text-sm font-semibold text-forest hover:underline">Back to role selection</Link>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-12">
        <div className="rounded-3xl bg-card p-6 shadow-[0_24px_50px_-28px_rgba(11,47,58,0.4)] ring-1 ring-ink/10 md:p-10">
          <h1 className="text-center font-display text-4xl font-medium text-forest md:text-5xl">Doctor registration</h1>
          <p className="mt-2 text-center text-ink/70">Submit your profile for the NaviCare team to review.</p>

          <ol className="mt-8 grid grid-cols-3 gap-2 text-center text-sm font-semibold">
            {["Wallet connected", "Profile submitted", "Admin review"].map((step, index) => (
              <li key={step} className="flex flex-col items-center gap-2">
                <span className={`grid size-11 place-items-center rounded-full font-display text-lg text-white ${doctor && index < 2 ? "bg-forest" : "bg-ink"}`}>
                  {doctor && index < 2 ? "✓" : index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <section className="mx-auto mt-10 max-w-2xl rounded-2xl bg-paper p-5 ring-1 ring-ink/10 sm:p-7">
            {doctor ? (
              <div role="status" className="text-center">
                <h2 className="font-display text-2xl font-medium text-forest">
                  {doctor.verified ? "Doctor profile approved" : "Application pending review"}
                </h2>
                <p className="mt-2 text-ink/70">{doctor.name} · {doctor.specialty}</p>
                <p className="mt-3 text-sm text-ink/60">
                  {doctor.verified
                    ? "Your profile is approved and can appear in the doctor directory."
                    : "Your profile is saved. An admin must approve it before it appears in the doctor directory."}
                </p>
              </div>
            ) : (
              <DoctorApplicationForm initialName={user.displayName} />
            )}
          </section>

          <p className="mx-auto mt-5 max-w-2xl text-center text-xs text-ink/55">
            This form saves your name and specialty. License and ID uploads are not stored by the current app, so submit documents to the review team separately before approval.
          </p>
        </div>
      </main>
    </>
  );
}

export default function Verify() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-ink/60">Loading your verification status…</p>}>
      <VerificationContent />
    </Suspense>
  );
}
