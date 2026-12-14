import { defineConfig } from "@prisma/prisma7/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "bun run prisma/seed.ts",
  },
  datasource: {
    // Prisma's schema-diff workflow runs against SQLite locally. Turso does
    // not support Prisma's direct migrate/db-push workflow.
    url: "file:./local.db",
  },
});
