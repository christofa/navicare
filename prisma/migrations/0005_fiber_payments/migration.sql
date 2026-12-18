ALTER TABLE "Consultation" ADD COLUMN "refundPaymentRef" TEXT;
ALTER TABLE "Consultation" ADD COLUMN "paymentMode" TEXT NOT NULL DEFAULT 'mock';
ALTER TABLE "Consultation" ADD COLUMN "fiberAmountShannons" TEXT;

CREATE TABLE "MarketplacePurchase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "buyerId" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "listingTitle" TEXT NOT NULL,
    "amountKobo" INTEGER NOT NULL,
    "fiberAmountShannons" TEXT,
    "paymentRef" TEXT,
    "paymentMode" TEXT NOT NULL DEFAULT 'mock',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MarketplacePurchase_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MarketplacePurchase_buyerId_createdAt_idx" ON "MarketplacePurchase"("buyerId", "createdAt");
CREATE INDEX "MarketplacePurchase_listingId_status_idx" ON "MarketplacePurchase"("listingId", "status");
