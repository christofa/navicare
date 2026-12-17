// POST /api/consultations/:id/end -> the patient or the doctor ends the session; the money is settled.
import { getUser } from "@/lib/auth";
import { endConsultation, loadForParticipant } from "@/lib/consultation";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

  const { id } = await params;
  const found = await loadForParticipant(id, user);
  if (!found) return Response.json({ error: "Not found." }, { status: 404 });

  const result = await endConsultation(found.consultation, found.role === "patient" ? "patient" : "diagnostician");
  if (!result) return Response.json({ error: "This session has already ended." }, { status: 409 });
  return Response.json({ ok: true, ...result });
}