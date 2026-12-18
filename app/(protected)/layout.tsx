import { Suspense, type ReactNode } from "react";
import { AuthDatabaseError, getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  // With Cache Components, this fallback is the only unauthenticated shell.
  // The session read suspends here and the authenticated subtree renders per request.
  return (
    <Suspense fallback={<p className="p-6 text-sm text-ink/60" role="status">Checking your session...</p>}>
      <AuthenticatedContent>{children}</AuthenticatedContent>
    </Suspense>
  );
}

async function AuthenticatedContent({ children }: { children: ReactNode }) {
  let user;
  try {
    user = await getUser();
  } catch (error) {
    if (!(error instanceof AuthDatabaseError)) throw error;
    console.error("Could not check the protected page session:", error.originalError);
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p role="alert" className="rounded-2xl bg-alert/10 p-6 text-alert">
          NaviCare cannot reach its database right now, so it cannot verify your session. Please check your Turso connection and try again.
        </p>
      </main>
    );
  }
  if (!user) redirect("/sign-in");
  return children;
}
