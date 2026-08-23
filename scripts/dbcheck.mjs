import "dotenv/config";
import postgres from "postgres";

console.log("connecting...");
const sql = postgres(process.env.DATABASE_URL, {
  connect_timeout: 15,
  max: 1,
});

const t0 = Date.now();
try {
  const result = await sql`SELECT 1 AS ok`;
  console.log("connected in", Date.now() - t0, "ms:", JSON.stringify(result));
} catch (e) {
  console.error("connect failed after", Date.now() - t0, "ms:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
