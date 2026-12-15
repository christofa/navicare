// The two small pieces of wallet sign-in that need no database.
import { ccc } from "@ckb-ccc/core";

// The exact words the wallet is asked to sign. The nonce makes every message different,
// so an old signature can never be reused (a "replay").
export function loginMessage(address: string, nonce: string) {
  return `Sign in to NaviCare\n\nWallet: ${address}\nNonce: ${nonce}`;
}

// True only if the signature really was made by the wallet's private key for this message.
export function isValidSignature(message: string, signature: ccc.Signature) {
  return ccc.Signer.verifyMessage(message, signature);
}