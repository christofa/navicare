// Connects a demo doctor to a real wallet, so that wallet can sign in and answer patients.
// Usage:  bun scripts/link-doctor.ts d1 <the doctor's wallet address>
// The wallet address is shown in your Turso "User" table after that wallet has signed in once.
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env.TURSO_DATABASE_URL ?? "file:./local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  }),
});

async function main() {
  const [doctorId, walletAddress] = process.argv.slice(2);
  if (!doctorId || !walletAddress) throw new Error("Usage: bun scripts/link-doctor.ts d1 <wallet address>");
  const doctor = await prisma.doctor.update({ where: { id: doctorId }, data: { walletAddress } });
  console.log(`${doctor.name} is now linked to ${walletAddress}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); }).finally(() => prisma.$disconnect());