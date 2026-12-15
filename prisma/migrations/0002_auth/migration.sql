-- AlterTable
ALTER TABLE "User" ADD COLUMN "identity" TEXT;

-- CreateTable
CREATE TABLE "Session" (
    "token" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuthNonce" (
    "walletAddress" TEXT NOT NULL PRIMARY KEY,
    "nonce" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL
);
