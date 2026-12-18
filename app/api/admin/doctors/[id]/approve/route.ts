import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });

  const { id } = await params;

  try {
    const result = await prisma.doctor.updateMany({
      where: { id, verified: false },
      data: { verified: true },
    });

    if (result.count === 0) {
      const doctor = await prisma.doctor.findUnique({ where: { id }, select: { id: true } });
      if (!doctor) return Response.json({ error: "Doctor profile not found." }, { status: 404 });
      return Response.json({ error: "This doctor is already approved." }, { status: 409 });
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not approve doctor profile:", error);
    return Response.json({ error: "Could not approve this doctor. Please try again." }, { status: 500 });
  }
}
