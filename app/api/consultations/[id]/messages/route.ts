// POST /api/consultations/:id/messages  { body }  -> send a chat message
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { endConsultation, isExpired, loadForParticipant } from "@/lib/consultation";

const Body = z.object({ body: z.string().trim().min(1).max(2000) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

  const { id } = await params;
  const found = await loadForParticipant(id, user);
  if (!found) return Response.json({ error: "Not found." }, { status: 404 });
  const { consultation: c, role } = found;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Write a message first." }, { status: 400 });

  if (c.status === "active" && isExpired(c.startedAt)) await endConsultation(c, "timeout");
  const fresh = await prisma.consultation.findUnique({ where: { id } });
  if (!fresh || fresh.status !== "active") return Response.json({ error: "This session has ended." }, { status: 409 });

  await prisma.chatMessage.create({ data: { consultationId: id, sender: role, body: parsed.data.body } });
  // The doctor's FIRST reply starts the billing clock rules (see settlement.ts).
  if (role === "doctor" && !fresh.firstReplyAt) {
    await prisma.consultation.update({ where: { id }, data: { firstReplyAt: new Date() } });
  }
  return Response.json({ ok: true });
}