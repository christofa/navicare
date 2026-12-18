import { createClient } from "@libsql/client";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) throw new Error("TURSO_DATABASE_URL is missing from the project environment.");
if (url.startsWith("libsql://") && !authToken) {
  throw new Error("TURSO_AUTH_TOKEN is required for the configured Turso database.");
}

const client = createClient({ url, authToken });

async function main() {
  const reportInfo = await client.execute('PRAGMA table_info("Report")');
  const reportColumns = new Set(reportInfo.rows.map((row) => String(row.name)));

  const reportColumnsToAdd: Array<[string, string]> = [
    ["description", `TEXT NOT NULL DEFAULT ''`],
    ["sha256", `TEXT NOT NULL DEFAULT ''`],
    ["ciphertext", "BLOB"],
    ["priceKobo", "INTEGER"],
    ["status", `TEXT NOT NULL DEFAULT 'private'`],
    ["encryptedDetails", "TEXT"],
  ];

  for (const [name, definition] of reportColumnsToAdd) {
    if (!reportColumns.has(name)) {
      await client.execute(`ALTER TABLE "Report" ADD COLUMN "${name}" ${definition}`);
    }
  }

  const consultationInfo = await client.execute('PRAGMA table_info("Consultation")');
  const consultationColumns = new Set(consultationInfo.rows.map((row) => String(row.name)));

  if (!consultationColumns.has("refundPaymentRef")) {
    await client.execute('ALTER TABLE "Consultation" ADD COLUMN "refundPaymentRef" TEXT');
  }
  if (!consultationColumns.has("paymentMode")) {
    await client.execute('ALTER TABLE "Consultation" ADD COLUMN "paymentMode" TEXT NOT NULL DEFAULT \'mock\'');
  }
  if (!consultationColumns.has("fiberAmountShannons")) {
    await client.execute('ALTER TABLE "Consultation" ADD COLUMN "fiberAmountShannons" TEXT');
  }

  await client.execute(`CREATE TABLE IF NOT EXISTS "MarketplacePurchase" (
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
  )`);
  await client.execute('CREATE INDEX IF NOT EXISTS "MarketplacePurchase_buyerId_createdAt_idx" ON "MarketplacePurchase"("buyerId", "createdAt")');
  await client.execute('CREATE INDEX IF NOT EXISTS "MarketplacePurchase_listingId_status_idx" ON "MarketplacePurchase"("listingId", "status")');

  const syncedInfo = await client.execute('PRAGMA table_info("Consultation")');
  const syncedColumns = new Set(syncedInfo.rows.map((row) => String(row.name)));
  const missingColumns = ["refundPaymentRef", "paymentMode", "fiberAmountShannons"].filter((name) => !syncedColumns.has(name));
  if (missingColumns.length > 0) throw new Error(`Schema sync incomplete; missing Consultation columns: ${missingColumns.join(", ")}`);

  const syncedReportInfo = await client.execute('PRAGMA table_info("Report")');
  const syncedReportColumns = new Set(syncedReportInfo.rows.map((row) => String(row.name)));
  const missingReportColumns = reportColumnsToAdd.map(([name]) => name).filter((name) => !syncedReportColumns.has(name));
  if (missingReportColumns.length > 0) throw new Error(`Schema sync incomplete; missing Report columns: ${missingReportColumns.join(", ")}`);

  const purchaseTable = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'MarketplacePurchase'");
  if (purchaseTable.rows.length === 0) throw new Error("Schema sync incomplete; MarketplacePurchase table is missing.");

  console.log("Report and Fiber payment schema synced to the configured database.");
}

main()
  .catch((error: unknown) => {
    console.error("Could not sync the Fiber payment schema:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => client.close());
