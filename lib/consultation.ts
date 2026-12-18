// Shared helpers for paid consultations (the 20-minute chats).
import { prisma } from "@/lib/prisma";
import { payments } from "@/lib/payments";
import { settleSession, SESSION_SECONDS, type EndedBy } from "@/lib/settlement";

const toSeconds = (d: Date) => Math.floor(d.getTime() / 1000);

type Who = { id: string; walletAddress: string };

// Is this person the patient or the doctor of this consultation? Anyone else gets null.
export async function loadForParticipant(consultationId: string, user: Who) {
  const consultation = await prisma.consultation.findUnique({ where: { id: consultationId } });
  if (!consultation) return null;
  const doctor = await prisma.doctor.findUnique({ where: { id: consultation.doctorId } });
  if (!doctor) return null;

  const role = consultation.patientId === user.id ? "patient"
    : doctor.walletAddress && doctor.walletAddress === user.walletAddress ? "doctor"
    : null;
  if (!role) return null;
  return { consultation, doctor, role } as const;
}

// Has the 20 minutes run out?
export function isExpired(startedAt: Date) {
  return toSeconds(new Date()) - toSeconds(startedAt) >= SESSION_SECONDS;
}

// Ends a consultation: works out the money, tells the payment layer, saves the result.
// Returns null if someone else already ended it (so nobody is charged twice).
export async function endConsultation(
  c: {
    id: string;
    startedAt: Date;
    firstReplyAt: Date | null;
    paymentRef: string | null;
    feeKobo: number;
    fiberAmountShannons: string | null;
  },
  endedBy: EndedBy,
) {
  // Claim it first. Only ONE caller can switch "active" to "ending".
  const claim = await prisma.consultation.updateMany({
    where: { id: c.id, status: "active" },
    data: { status: "ending" },
  });
  if (claim.count === 0) return null;

  const now = new Date();
  const result = settleSession({
    startedAt: toSeconds(c.startedAt),
    endedAt: toSeconds(now),
    endedBy,
    firstReplyAt: c.firstReplyAt ? toSeconds(c.firstReplyAt) : null,
  });
  let refundPaymentRef: string | null = null;
  try {
    const payment = await payments.settle({
      ref: c.paymentRef ?? "",
      chargedKobo: result.charged,
      refundedKobo: result.refunded,
      originalKobo: c.feeKobo,
      fiberAmountShannons: c.fiberAmountShannons,
    });
    refundPaymentRef = payment.refundRef;
  } catch (error) {
    // Keep the consultation retryable if the refund could not be completed.
    await prisma.consultation.updateMany({ where: { id: c.id, status: "ending" }, data: { status: "active" } });
    throw error;
  }

  await prisma.consultation.update({
    where: { id: c.id },
    data: {
      status: "ended",
      endedAt: now,
      endedBy,
      chargedKobo: result.charged,
      refundedKobo: result.refunded,
      doctorShareKobo: result.diagShare,
      platformShareKobo: result.navicareShare,
      settleReason: result.reason,
      refundPaymentRef,
    },
  });
  return { ...result, refundPaymentRef };
}
