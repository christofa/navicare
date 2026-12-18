import { z } from "zod";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ReportInput = z.object({
  title: z.string().trim().min(2).max(100),
  category: z.enum(["Cardiovascular", "Metabolic", "Neurology", "Oncology", "Immunology", "Respiratory"]),
  description: z.string().trim().min(5).max(500),
  priceNaira: z.coerce.number().int().min(1).max(10_000_000),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i),
});

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in to list a report." }, { status: 401 });
  if (!user.role || !["patient", "admin"].includes(user.role.toLowerCase())) {
    return Response.json({ error: "Only patient accounts can list reports." }, { status: 403 });
  }

  const parsed = ReportInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the report details and try again." }, { status: 400 });

  const input = parsed.data;
  const report = await prisma.report.create({
    data: {
      ownerId: user.id,
      title: input.title,
      category: input.category,
      description: input.description,
      priceKobo: input.priceNaira * 100,
      sha256: input.sha256.toLowerCase(),
      status: "listed",
    },
    select: { id: true },
  });

  return Response.json({ ok: true, reportId: report.id }, { status: 201 });
}
