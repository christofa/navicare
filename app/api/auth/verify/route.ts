// Step 2 of sign-in: the wallet sends back its signature. If it is genuine, we log the user in.
import { z } from "zod";
import type { ccc } from "@ckb-ccc/core";
import { prisma } from "@/lib/prisma";
import { startSession } from "@/lib/auth";
import { loginMessage, isValidSignature } from "@/lib/wallet-auth";

const Body = z.object({
  address: z.string().min(10),
  message: z.string(),
  signature: z.object({
    signature: z.string(),
    identity: z.string(),
    signType: z.enum(["JoyId", "CkbSecp256k1", "EvmPersonal"]),
  }),
});

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json());
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const walletAddress = body.data.address;
  const { message } = body.data;
  const signature = body.data.signature as ccc.Signature;

  // 1. The one-time message must exist, be fresh, and match exactly what we asked to sign.
  const nonce = await prisma.authNonce.findUnique({ where: { walletAddress } });
  if (!nonce || nonce.expiresAt < new Date() || message !== loginMessage(walletAddress, nonce.nonce)) {
    return Response.json({ error: "Sign-in expired. Please try again." }, { status: 400 });
  }

  // 2. The signature must be genuine.
  if (!(await isValidSignature(message, signature))) {
    return Response.json({ error: "Signature check failed." }, { status: 401 });
  }

  // 3. The first key to sign for an address owns it. A different key cannot take it over later.
  const existing = await prisma.user.findUnique({ where: { walletAddress } });
  if (existing?.identity && existing.identity !== signature.identity) {
    return Response.json({ error: "This wallet address belongs to a different key." }, { status: 403 });
  }
  const user = await prisma.user.upsert({
    where: { walletAddress },
    create: { walletAddress, identity: signature.identity },
    update: existing?.identity ? {} : { identity: signature.identity },
  });

  // 4. Use the message only once, then open the session.
  await prisma.authNonce.delete({ where: { walletAddress } });
  await startSession(user.id);
  return Response.json({ ok: true });
}
