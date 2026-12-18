import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

const walletAddress = process.argv[2]?.trim().toLowerCase();

if (!walletAddress) {
  console.error("Usage: bun scripts/set-admin.ts <wallet-address>");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env.TURSO_DATABASE_URL ?? "file:./local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  }),
});

try {
  const user = await prisma.user.update({
    where: { walletAddress },
    data: { role: "admin" },
    select: { displayName: true },
  });
  console.log(`Admin access configured for ${user.displayName}.`);
} catch (error) {
  console.error("Could not configure admin access. Sign in with this wallet first, then retry.", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
