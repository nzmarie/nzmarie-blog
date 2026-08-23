import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";

async function main() {
  const removedStats = await db.execute(sql`
    DELETE FROM post_stats
    WHERE language = 'zh'
      AND post_id LIKE '%-zh'
      AND EXISTS (
        SELECT 1 FROM post_stats other
        WHERE other.post_id = left(post_stats.post_id, length(post_stats.post_id) - 3)
          AND other.language = 'zh'
      )
    RETURNING post_id
  `);
  console.log("removed merged stat rows:", removedStats.length);

  const removedDaily = await db.execute(sql`
    DELETE FROM daily_stats
    WHERE language = 'zh'
      AND post_id LIKE '%-zh'
      AND EXISTS (
        SELECT 1 FROM daily_stats other
        WHERE other.post_id = left(daily_stats.post_id, length(daily_stats.post_id) - 3)
          AND other.language = 'zh'
          AND other.date = daily_stats.date
      )
    RETURNING post_id
  `);
  console.log("removed merged daily rows:", removedDaily.length);

  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e.message);
  process.exit(1);
});
