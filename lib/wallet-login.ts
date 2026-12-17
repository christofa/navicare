import type { ccc } from "@ckb-ccc/core";

type AuthResponse = {
  message?: unknown;
  error?: unknown;
  ok?: unknown;
};

type SessionResponse = {
  authenticated?: unknown;
  walletAddress?: unknown;
  error?: unknown;
};

async function postAuthRequest(path: string, body: unknown): Promise<AuthResponse> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const result = (await response.json().catch(() => null)) as AuthResponse | null;
  console.info("[login]", path, "->", response.status, result); // LOG
  if (!response.ok) {
    throw new Error(typeof result?.error === "string" ? result.error : "Wallet sign-in failed.");
  }
  if (!result) throw new Error("The sign-in server returned an invalid response.");

  return result;
}

export async function authenticateWallet(address: string, signer: ccc.Signer) {
  const nonceResult = await postAuthRequest("/api/auth/nonce", { address });
  if (typeof nonceResult.message !== "string") {
    throw new Error("Could not start wallet sign-in. Please try again.");
  }

  const message = nonceResult.message;
  console.info("[login] asking the wallet to sign..."); // LOG
  const signature = await signer.signMessage(message);
  console.info("[login] wallet signed it:", signature.signType); // LOG
  const verifyResult = await postAuthRequest("/api/auth/verify", {
    address,
    message,
    signature,
  });

  if (verifyResult.ok !== true) {
    throw new Error(typeof verifyResult.error === "string" ? verifyResult.error : "Wallet verification failed.");
  }
}

export async function ensureWalletAuthenticated(address: string, signer: ccc.Signer) {
  console.info("[login] wallet connected:", address); // LOG
  const response = await fetch("/api/auth/session", { cache: "no-store" });
  const session = (await response.json().catch(() => null)) as SessionResponse | null;

  if (!response.ok || !session) {
    throw new Error(
      typeof session?.error === "string"
        ? session.error
        : "Could not check your sign-in session. Please try again.",
    );
  }

  if (session.authenticated === true && session.walletAddress === address) return;

  await authenticateWallet(address, signer);
}
