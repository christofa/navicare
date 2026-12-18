import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const specialties = ["Cardiology", "Internal Medicine", "Neurology", "Pulmonology"] as const;
const Body = z.object({
  name: z.string().trim().min(2).max(80),
  specialty: z.enum(specialties),
});

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in first." }, { status: 401 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Enter your name and choose a valid specialty." }, { status: 400 });
  }

  const existing = await prisma.doctor.findUnique({ where: { walletAddress: user.walletAddress } });
  if (existing) {
    return Response.json({ error: "A doctor profile is already linked to this wallet." }, { status: 409 });
  }

  try {
    const doctor = await prisma.doctor.create({
      data: {
        id: randomUUID(),
        name: parsed.data.name,
        initials: initials(parsed.data.name),
        specialty: parsed.data.specialty,
        slot: "Availability to be confirmed",
        availableToday: false,
        sessions: 0,
        verified: false,
        walletAddress: user.walletAddress,
      },
      select: { id: true },
    });

    return Response.json({ ok: true, id: doctor.id }, { status: 201 });
  } catch (error) {
    console.error("Could not submit doctor application:", error);
    return Response.json({ error: "Could not submit your application. Please try again." }, { status: 500 });
  }
}
