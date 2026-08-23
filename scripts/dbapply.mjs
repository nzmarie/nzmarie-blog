import "dotenv/config";
import fs from "fs";
import path from "path";
import postgres from "postgres";

console.log("connecting...");
const sql = postgres(process.env.DATABASE_URL, {
  connect_timeout: 15,
  max: 1,
  prepare: false,
});

const scriptPath = process.argv[2] ?? "db/init_cockroachdb.sql";
const raw = fs.readFileSync(path.resolve(process.cwd(), scriptPath), "utf8");
const statements = raw
  .split(";")
  .map((s) => s.replace(/--[^\n]*/g, "").trim())
  .filter((s) => s.length > 0);

try {
  console.log(`applying ${statements.length} statements`);
  for (const [i, statement] of statements.entries()) {
    await sql.unsafe(statement);
    const preview = statement.replace(/\s+/g, " ").slice(0, 60);
    console.log(`ok (${i + 1}):`, preview);
  }
  console.log(`Applied ${statements.length} statements from ${scriptPath}`);
} catch (e) {
  console.error("Failed:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
