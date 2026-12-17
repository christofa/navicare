// The session fee rules in ONE place. Pure function: the same numbers feed the payment,
// the doctor's earnings page and the receipt. All money is whole kobo (₦1 = 100 kobo).

export type EndedBy = "patient" | "diagnostician" | "system" | "timeout" | "completed";

export const FEE_KOBO = 300_000; // ₦3,000
export const HALF_KOBO = 150_000; // ₦1,500
export const SESSION_SECONDS = 20 * 60; // a session lasts 20 minutes
export const THRESHOLD_SECONDS = 6 * 60; // the 6-minute mark
export const DIAG_PERCENT = 70; // the doctor keeps 70%, NaviCare keeps 30%

export interface SettleInput {
  startedAt: number; // unix seconds: the session began
  endedAt: number; // unix seconds
  endedBy: EndedBy;
  firstReplyAt: number | null; // when the doctor first replied, or null
}

export interface SettleResult {
  charged: number;
  refunded: number;
  diagShare: number;
  navicareShare: number;
  reason: string;
}

export function settleSession(i: SettleInput): SettleResult {
  const elapsed = Math.max(0, i.endedAt - i.startedAt);
  let charged: number;
  let reason: string;

  if (i.firstReplyAt === null) {
    charged = 0;
    reason = "No reply from the doctor: full refund";
  } else if (i.endedBy === "completed" || i.endedBy === "timeout" || elapsed >= SESSION_SECONDS) {
    charged = FEE_KOBO;
    reason = "Full 20-minute session";
  } else if (i.endedBy === "patient") {
    // The patient ended it after getting at least one reply.
    if (elapsed < THRESHOLD_SECONDS) {
      charged = HALF_KOBO;
      reason = "Patient ended before 6 minutes: ₦1,500";
    } else {
      charged = FEE_KOBO;
      reason = "Patient ended after 6 minutes: ₦3,000";
    }
  } else {
    // The doctor (or the system) ended it.
    if (elapsed < THRESHOLD_SECONDS) {
      charged = 0;
      reason = "Doctor ended before 6 minutes: full refund";
    } else {
      charged = HALF_KOBO;
      reason = "Doctor ended after 6 minutes: ₦1,500";
    }
  }

  const diagShare = Math.floor((charged * DIAG_PERCENT) / 100);
  return { charged, refunded: FEE_KOBO - charged, diagShare, navicareShare: charged - diagShare, reason };
}