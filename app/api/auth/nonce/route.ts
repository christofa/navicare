// Step 1 of sign-in: the browser says "I am this wallet". We reply with a one-time message to sign.
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { loginMessage } from "@/lib/wallet-auth";

const Body = z.object({ address: z.string().min(10) });

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json());
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const walletAddress = body.data.address;

  const nonce = randomBytes(16).toString("hex");
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // valid for 5 minutes
  await prisma.authNonce.upsert({
    where: { walletAddress },
    create: { walletAddress, nonce, expiresAt },
    update: { nonce, expiresAt },
  });
  return Response.json({ message: loginMessage(walletAddress, nonce) });
}