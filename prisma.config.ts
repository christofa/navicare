import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "bun run prisma/seed.ts",
  },
  datasource: {
    url: env("TURSO_DATABASE_URL"),
  },
});
