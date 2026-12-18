import "server-only";
import { createFiberInvoice, payFiberInvoice } from "@/lib/fiber-rpc";

export type PaymentMode = "mock" | "live";
export type PaymentResult = { ref: string; mode: PaymentMode; amountShannons: string | null };

export interface Payments {
  readonly mode: PaymentMode;
  hold(args: {
    userId: string;
    amountKobo: number;
    fiberAmountShannons?: string;
    description?: string;
  }): Promise<PaymentResult>;
  settle(args: {
    ref: string;
    chargedKobo: number;
    refundedKobo: number;
    originalKobo: number;
    fiberAmountShannons: string | null;
  }): Promise<{ refundRef: string | null }>;
}

class MockPayments implements Payments {
  readonly mode = "mock" as const;

  async hold({ userId, amountKobo }: Parameters<Payments["hold"]>[0]): Promise<PaymentResult> {
    const ref = `mock-${crypto.randomUUID()}`;
    console.info(`[payments:mock] held ${amountKobo} kobo for ${userId} (${ref})`);
    return { ref, mode: this.mode, amountShannons: null };
  }

  async settle({ ref, chargedKobo, refundedKobo }: Parameters<Payments["settle"]>[0]) {
    console.info(`[payments:mock] ${ref}: charged ${chargedKobo} kobo, refunded ${refundedKobo} kobo`);
    return { refundRef: null };
  }
}

class FiberPayments implements Payments {
  readonly mode = "live" as const;

  async hold({ userId, fiberAmountShannons, description }: Parameters<Payments["hold"]>[0]): Promise<PaymentResult> {
    const amount = fiberAmountShannons ?? process.env.FIBER_CHAT_AMOUNT_SHANNONS ?? "100000000";
    const invoice = await createFiberInvoice("PLATFORM", amount, description ?? "NaviCare consultation payment");
    const paid = await payFiberInvoice("PATIENT", invoice);
    console.info(`[payments:fiber] ${paid.payment_hash} paid by demo patient node for ${userId}`);
    return { ref: paid.payment_hash, mode: this.mode, amountShannons: BigInt(amount).toString() };
  }

  async settle({ ref, refundedKobo, originalKobo, fiberAmountShannons }: Parameters<Payments["settle"]>[0]) {
    if (ref.startsWith("mock-") || !fiberAmountShannons || refundedKobo <= 0) return { refundRef: null };

    const refundAmount = (BigInt(fiberAmountShannons) * BigInt(refundedKobo)) / BigInt(originalKobo);
    if (refundAmount <= BigInt(0)) return { refundRef: null };

    const invoice = await createFiberInvoice("PATIENT", refundAmount.toString(), "NaviCare consultation refund");
    const paid = await payFiberInvoice("PLATFORM", invoice);
    console.info(`[payments:fiber] ${paid.payment_hash} refunded ${refundAmount} shannons for ${ref}`);
    return { refundRef: paid.payment_hash };
  }
}

export const payments: Payments = process.env.FIBER_MODE?.toLowerCase() === "live"
  ? new FiberPayments()
  : new MockPayments();
