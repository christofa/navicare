// GET /api/consultations/:id -> the session, its messages, and how many seconds are left.
// The chat screen asks for this every few seconds.
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SESSION_SECONDS } from "@/lib/settlement";
import { endConsultation, isExpired, loadForParticipant } from "@/lib/consultation";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

  const { id } = await params;
  let found = await loadForParticipant(id, user);
  if (!found) return Response.json({ error: "Not found." }, { status: 404 });

  // The 20 minutes ran out: close it now.
  if (found.consultation.status === "active" && isExpired(found.consultation.startedAt)) {
    await endConsultation(found.consultation, "timeout");
    found = await loadForParticipant(id, user);
    if (!found) return Response.json({ error: "Not found." }, { status: 404 });
  }

  const { consultation: c, doctor, role } = found;
  const messages = await prisma.chatMessage.findMany({
    where: { consultationId: id },
    orderBy: { createdAt: "asc" },
  });
  const elapsed = Math.floor((Date.now() - c.startedAt.getTime()) / 1000);

  return Response.json({
    id: c.id,
    role,
    status: c.status,
    paymentMode: c.paymentMode,
    paymentRef: c.paymentRef,
    refundPaymentRef: c.refundPaymentRef,
    doctor: { name: doctor.name, specialty: doctor.specialty },
    secondsLeft: c.status === "active" ? Math.max(0, SESSION_SECONDS - elapsed) : 0,
    result: c.status === "ended"
      ? { charged: c.chargedKobo, refunded: c.refundedKobo, doctorShare: c.doctorShareKobo, reason: c.settleReason }
      : null,
    messages: messages.map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: m.createdAt })),
  });
}
