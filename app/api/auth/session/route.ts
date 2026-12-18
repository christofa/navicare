import { AuthDatabaseError, getUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getUser();

    return Response.json(
      { authenticated: Boolean(user), walletAddress: user?.walletAddress ?? null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    // A database outage is a 503. Next's prerender suspension must propagate
    // so this request-time handler is not mistaken for an unauthenticated response.
    if (!(error instanceof AuthDatabaseError)) throw error;
    console.error("Could not read the authentication session:", error.originalError);
    return Response.json(
      { error: "Authentication is temporarily unavailable. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
