// The payment layer. Every part of the app talks to `payments`, never to Fiber directly.
// TODAY: a pretend (mock) provider so the whole flow works end to end.
// NEXT:  a FiberPayments class that opens a Fiber channel on CKB testnet, with the same two methods.
// Swapping it in means changing ONE line at the bottom of this file.

export interface Payments {
  // Reserve the fee when a session starts. Returns a reference to find the payment later.
  hold(args: { userId: string; amountKobo: number }): Promise<{ ref: string }>;
  // When the session ends: keep `chargedKobo`, give `refundedKobo` back.
  settle(args: { ref: string; chargedKobo: number; refundedKobo: number }): Promise<void>;
}

class MockPayments implements Payments {
  async hold({ userId, amountKobo }: { userId: string; amountKobo: number }) {
    const ref = `mock-${crypto.randomUUID()}`;
    console.info(`[payments:mock] held ₦${amountKobo / 100} for ${userId} (${ref})`);
    return { ref };
  }
  async settle({ ref, chargedKobo, refundedKobo }: { ref: string; chargedKobo: number; refundedKobo: number }) {
    console.info(`[payments:mock] ${ref}: charged ₦${chargedKobo / 100}, refunded ₦${refundedKobo / 100}`);
  }
}

export const payments: Payments = new MockPayments();