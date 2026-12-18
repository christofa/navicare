// POST /api/consultations  { doctorId }  -> start a paid consultation (or resume the one already open)
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { payments } from "@/lib/payments";
import { FEE_KOBO } from "@/lib/settlement";
import { endConsultation, isExpired } from "@/lib/consultation";

const Body = z.object({ doctorId: z.string().min(1) });

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Choose a doctor first." }, { status: 400 });

  const doctor = await prisma.doctor.findUnique({ where: { id: body.data.doctorId } });
  if (!doctor || !doctor.verified) return Response.json({ error: "Doctor not found." }, { status: 404 });
  if (doctor.walletAddress === user.walletAddress) {
    return Response.json({ error: "You cannot start a consultation with yourself." }, { status: 400 });
  }

  // Already in a session? Go back to it. If its 20 minutes ran out, close it first.
  const open = await prisma.consultation.findFirst({ where: { patientId: user.id, status: "active" } });
  if (open) {
    if (!isExpired(open.startedAt)) return Response.json({ id: open.id });
    await endConsultation(open, "timeout");
  }

  // The live provider returns only after the Fiber testnet payment succeeds.
  let payment: Awaited<ReturnType<typeof payments.hold>>;
  try {
    payment = await payments.hold({ userId: user.id, amountKobo: FEE_KOBO });
  } catch (error) {
    console.error("Consultation payment failed:", error);
    return Response.json({ error: "Fiber payment did not complete. Check the testnet nodes and try again." }, { status: 502 });
  }

  const consultation = await prisma.consultation.create({
    data: {
      patientId: user.id,
      doctorId: doctor.id,
      feeKobo: FEE_KOBO,
      paymentRef: payment.ref,
      paymentMode: payment.mode,
      fiberAmountShannons: payment.amountShannons,
    },
  });
  return Response.json({ id: consultation.id });
}
