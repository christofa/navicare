import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "bun run prisma/seed.ts",
  },
  datasource: {
    // Client generation reads the schema but does not connect to a database.
    // Use a local fallback so postinstall can generate without deployment secrets.
    url: process.env.TURSO_DATABASE_URL || "file:./dev.db",
  },
});
