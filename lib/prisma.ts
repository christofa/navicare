import "server-only";
// The one database connection for the whole app (Prisma on top of SQLite/Turso).
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/generated/prisma/client";

// Which database do we use?
//   TURSO_DATABASE_URL set   -> the real Turso database on the internet
//   otherwise                -> the local file (local.db) on your computer
// To switch between them, add or remove the # in front of the TURSO lines in your .env file.
const url = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:./local.db";

// During development Next.js reloads files often. Keeping the client on `globalThis`
// stops it from opening a new connection on every reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaLibSql({ url, authToken: process.env.TURSO_AUTH_TOKEN }),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
