import { getUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getUser();

    return Response.json(
      { authenticated: Boolean(user), walletAddress: user?.walletAddress ?? null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not read the authentication session:", error);
    return Response.json(
      { error: "Authentication is temporarily unavailable. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
