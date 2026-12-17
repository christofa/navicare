-- AlterTable: a doctor can be linked to a real wallet
ALTER TABLE "Doctor" ADD COLUMN "walletAddress" TEXT;

-- CreateTable
CREATE TABLE "Consultation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "feeKobo" INTEGER NOT NULL DEFAULT 300000,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "firstReplyAt" DATETIME,
    "endedAt" DATETIME,
    "endedBy" TEXT,
    "chargedKobo" INTEGER,
    "refundedKobo" INTEGER,
    "doctorShareKobo" INTEGER,
    "platformShareKobo" INTEGER,
    "settleReason" TEXT,
    "paymentRef" TEXT,
    "doctorPaid" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Consultation_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Consultation_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "consultationId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Doctor_walletAddress_key" ON "Doctor"("walletAddress");
CREATE INDEX "Consultation_patientId_idx" ON "Consultation"("patientId");
CREATE INDEX "Consultation_doctorId_idx" ON "Consultation"("doctorId");
CREATE INDEX "ChatMessage_consultationId_createdAt_idx" ON "ChatMessage"("consultationId", "createdAt");