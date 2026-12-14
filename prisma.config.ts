import { defineConfig } from "@prisma/prisma7/config";

const databaseUrl = process.env.TURSO_DATABASE_URL ?? "file:./local.db";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "bun run prisma/seed.ts",
  },
  datasource: {
    url: databaseUrl,
  },
});