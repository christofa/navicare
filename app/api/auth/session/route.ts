import { getUser } from "@/lib/auth";

export async function GET() {
  const user = await getUser();

  return Response.json(
    { authenticated: Boolean(user), walletAddress: user?.walletAddress ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
