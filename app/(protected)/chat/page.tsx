import { Suspense } from "react";
import Link from "next/link";
import DashShell from "@/components/DashShell";
import ConsultationChat from "@/components/ConsultationChat";
import { AuthDatabaseError, getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { doctorNav, patientNav } from "@/lib/nav";
import { redirect } from "next/navigation";

// /chat?doctor=d1  -> start a new session with that doctor
// /chat?c=abc123   -> open an existing session (patients and doctors both use this)
async function ChatContent({ searchParams }: { searchParams: Promise<{ c?: string; doctor?: string }> }) {
  let user;
  try {
    user = await getUser();
  } catch (error) {
    if (!(error instanceof AuthDatabaseError)) throw error;
    console.error("Could not load the chat user's session:", error.originalError);
    return (
      <p role="alert" className="rounded-2xl bg-alert/10 p-6 text-alert">
        Chat is temporarily unavailable because the database could not be reached. Please try again in a moment.
      </p>
    );
  }
  if (!user) redirect("/sign-in");

  const { c, doctor } = await searchParams;
  let asDoctor;
  try {
    asDoctor = await prisma.doctor.findFirst({ where: { walletAddress: user.walletAddress } });
  } catch (error) {
    console.error("Could not look up the chat user's doctor profile:", error);
    return (
      <p role="alert" className="rounded-2xl bg-alert/10 p-6 text-alert">
        Chat is temporarily unavailable because the database could not be reached. Please try again in a moment.
      </p>
    );
  }

  return (
    <DashShell
      nav={asDoctor ? doctorNav : patientNav}
      active={asDoctor ? "/diagnostician" : "/chat"}
      user={{ name: asDoctor ? asDoctor.name : user.displayName, role: asDoctor ? "Diagnostician" : "Patient" }}
    >
      {c || doctor ? (
        <ConsultationChat key={c ?? doctor} consultationId={c} doctorId={doctor} />
      ) : (
        <div className="rounded-2xl bg-card p-6 text-center ring-1 ring-ink/10">
          <p className="font-display text-2xl">Choose a doctor to start a chat</p>
          <Link href="/doctors" className="mt-4 inline-block rounded-full bg-forest px-6 py-3 font-bold text-white">See doctors</Link>
        </div>
      )}
    </DashShell>
  );
}

export default function ChatPage({ searchParams }: { searchParams: Promise<{ c?: string; doctor?: string }> }) {
  return (
    <Suspense fallback={<p className="rounded-2xl bg-card p-6 text-ink/70">Loading chat…</p>}>
      <ChatContent searchParams={searchParams} />
    </Suspense>
  );
}
