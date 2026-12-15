
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

async function main() {
  if (!url) throw new Error("TURSO_DATABASE_URL is missing. Add it to your .env file.");
  if (url.startsWith("libsql://") && !authToken) throw new Error("TURSO_AUTH_TOKEN is missing. Add it to your .env file.");

  const turso = createClient({ url, authToken });
  console.log("Connecting to", url);
  await turso.execute("SELECT 1"); // fails here, with a clear message, if the URL or token is wrong

  // A small notebook inside Turso that remembers which migrations were already sent.
  await turso.execute(`CREATE TABLE IF NOT EXISTS _sent_migrations (name TEXT PRIMARY KEY, sent_at TEXT NOT NULL)`);
  const done = new Set((await turso.execute("SELECT name FROM _sent_migrations")).rows.map((r) => String(r.name)));

  const dir = "prisma/migrations";
  if (!existsSync(dir)) throw new Error("No prisma/migrations folder. Run: bunx prisma7 migrate dev --name init");
  // Folder names start with a timestamp, so alphabetical order = the order they were created.
  const migrations = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

  for (const name of migrations) {
    if (done.has(name)) {
      console.log("skip  ", name, "(already sent)");
      continue;
    }
    const sql = readFileSync(join(dir, name, "migration.sql"), "utf8");
    await turso.executeMultiple(sql); // runs every statement in the file
    await turso.execute({ sql: "INSERT INTO _sent_migrations (name, sent_at) VALUES (?, ?)", args: [name, new Date().toISOString()] });
    console.log("sent  ", name);
  }

  const tables = await turso.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  console.log("Tables now in Turso:", tables.rows.map((r) => r.name).join(", "));
}

main().catch((e) => {
  console.error("\nFAILED:", e instanceof Error ? e.message : e);
  process.exit(1);
});
