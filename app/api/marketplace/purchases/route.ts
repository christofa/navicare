import { z } from "zod";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { payments } from "@/lib/payments";

const Body = z.object({ listingId: z.string().min(1) });

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  if (!["researcher", "admin"].includes(user.role.toLowerCase())) {
    return Response.json({ error: "Marketplace purchases are for researchers." }, { status: 403 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Choose a report to purchase." }, { status: 400 });
  const listing = await prisma.report.findFirst({
    where: { id: parsed.data.listingId, status: "listed", priceKobo: { not: null } },
    select: { id: true, ownerId: true, title: true, priceKobo: true },
  });
  if (!listing) return Response.json({ error: "That marketplace listing was not found or is no longer available." }, { status: 404 });
  if (listing.ownerId === user.id) return Response.json({ error: "You cannot purchase your own report listing." }, { status: 400 });

  const prior = await prisma.marketplacePurchase.findFirst({
    where: { buyerId: user.id, listingId: listing.id, status: "paid" },
  });
  if (prior) return Response.json({ error: "You have already purchased this report." }, { status: 409 });

  const amountKobo = listing.priceKobo!;
  const fiberAmountShannons = payments.mode === "live"
    ? process.env.FIBER_MARKETPLACE_AMOUNT_SHANNONS ?? "100000000"
    : null;
  const purchase = await prisma.marketplacePurchase.create({
    data: {
      buyerId: user.id,
      listingId: listing.id,
      listingTitle: listing.title,
      amountKobo,
      fiberAmountShannons,
      paymentMode: payments.mode,
      status: "pending",
    },
  });

  try {
    const payment = await payments.hold({
      userId: user.id,
      amountKobo,
      fiberAmountShannons: fiberAmountShannons ?? undefined,
      description: `NaviCare marketplace: ${listing.title}`,
    });
    await prisma.marketplacePurchase.update({
      where: { id: purchase.id },
      data: { status: "paid", paymentRef: payment.ref, paymentMode: payment.mode, fiberAmountShannons: payment.amountShannons },
    });
    return Response.json({
      ok: true,
      paymentMode: payment.mode,
      paymentRef: payment.ref,
      amountShannons: payment.amountShannons,
    });
  } catch (error) {
    console.error("Marketplace payment failed:", error);
    await prisma.marketplacePurchase.update({ where: { id: purchase.id }, data: { status: "failed" } });
    return Response.json({ error: "Fiber payment did not complete. Check the testnet nodes and try again." }, { status: 502 });
  }
}
