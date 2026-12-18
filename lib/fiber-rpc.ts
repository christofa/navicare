import "server-only";

type RpcEnvelope<T> = {
  result?: T;
  error?: { code?: number; message?: string; data?: unknown };
};

export type FiberPayment = {
  payment_hash: string;
  status: string;
  failed_error?: string | null;
};

const endpoint = (name: "PLATFORM" | "PATIENT") => {
  const value = process.env[`FIBER_${name}_RPC_URL`];
  return value ?? (name === "PLATFORM" ? "http://127.0.0.1:8227/" : "http://127.0.0.1:8237/");
};

let nextId = 1;

export async function fiberRpc<T>(node: "PLATFORM" | "PATIENT", method: string, params: unknown[] = []): Promise<T> {
  let response: Response;
  try {
    response = await fetch(endpoint(node), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: nextId++, method, params }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error(`Could not reach the local Fiber ${node.toLowerCase()} node.`);
  }

  if (!response.ok) throw new Error(`Fiber RPC returned HTTP ${response.status}.`);
  const payload = (await response.json()) as RpcEnvelope<T>;
  if (payload.error) throw new Error(payload.error.message ?? `Fiber RPC ${method} failed.`);
  if (payload.result === undefined) throw new Error(`Fiber RPC ${method} returned no result.`);
  return payload.result;
}

export function toRpcAmount(value: string) {
  const shannons = BigInt(value.trim());
  if (shannons <= BigInt(0)) throw new Error("Fiber payment amount must be greater than zero.");
  return `0x${shannons.toString(16)}`;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function payFiberInvoice(sender: "PLATFORM" | "PATIENT", invoice: string) {
  const submitted = await fiberRpc<FiberPayment>(sender, "send_payment", [{ invoice }]);
  const paymentHash = submitted.payment_hash;
  if (!paymentHash) throw new Error("Fiber did not return a payment hash.");

  const deadline = Date.now() + 90_000;
  let payment = submitted;
  while (Date.now() < deadline) {
    if (payment.status === "Success") return payment;
    if (!["Created", "Inflight"].includes(payment.status)) {
      throw new Error(payment.failed_error || `Fiber payment ended with status ${payment.status}.`);
    }
    await pause(1_000);
    payment = await fiberRpc<FiberPayment>(sender, "get_payment", [{ payment_hash: paymentHash }]);
  }

  throw new Error(`Fiber payment ${paymentHash} is still pending. Check it before retrying.`);
}

export async function createFiberInvoice(receiver: "PLATFORM" | "PATIENT", amountShannons: string, description: string) {
  const result = await fiberRpc<{ invoice_address: string }>(receiver, "new_invoice", [{
    amount: toRpcAmount(amountShannons),
    currency: "Fibt",
    description,
    expiry: "0xe10",
  }]);
  if (!result.invoice_address) throw new Error("Fiber did not return an invoice address.");
  return result.invoice_address;
}
