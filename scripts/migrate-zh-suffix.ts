import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";

async function main() {
  const merged = await db.execute(sql`
    UPDATE post_stats AS target
    SET views = COALESCE(target.views, 0) + COALESCE(legacy.views, 0),
        likes = COALESCE(target.likes, 0) + COALESCE(legacy.likes, 0),
        ai_questions = COALESCE(target.ai_questions, 0) + COALESCE(legacy.ai_questions, 0),
        ai_summaries = COALESCE(target.ai_summaries, 0) + COALESCE(legacy.ai_summaries, 0),
        comments = COALESCE(target.comments, 0) + COALESCE(legacy.comments, 0)
    FROM post_stats AS legacy
    WHERE legacy.language = 'zh'
      AND legacy.post_id LIKE '%-zh'
      AND target.post_id = left(legacy.post_id, length(legacy.post_id) - 3)
      AND target.language = 'zh'
    RETURNING target.post_id
  `);
  console.log("merged into existing:", merged.length);

  const renamed = await db.execute(sql`
    UPDATE post_stats
    SET post_id = left(post_id, length(post_id) - 3)
    WHERE language = 'zh'
      AND post_id LIKE '%-zh'
      AND NOT EXISTS (
        SELECT 1 FROM post_stats other
        WHERE other.post_id = left(post_stats.post_id, length(post_stats.post_id) - 3)
          AND other.language = 'zh'
      )
    RETURNING post_id
  `);
  console.log("renamed without conflict:", renamed.length);

  const dailyMerged = await db.execute(sql`
    UPDATE daily_stats AS target
    SET views = COALESCE(target.views, 0) + COALESCE(legacy.views, 0),
        likes = COALESCE(target.likes, 0) + COALESCE(legacy.likes, 0),
        ai_questions = COALESCE(target.ai_questions, 0) + COALESCE(legacy.ai_questions, 0),
        ai_summaries = COALESCE(target.ai_summaries, 0) + COALESCE(legacy.ai_summaries, 0),
        comments = COALESCE(target.comments, 0) + COALESCE(legacy.comments, 0)
    FROM daily_stats AS legacy
    WHERE legacy.language = 'zh'
      AND legacy.post_id LIKE '%-zh'
      AND target.date = legacy.date
      AND target.post_id = left(legacy.post_id, length(legacy.post_id) - 3)
      AND target.language = 'zh'
    RETURNING target.post_id
  `);
  console.log("daily merged:", dailyMerged.length);

  const dailyRenamed = await db.execute(sql`
    UPDATE daily_stats
    SET post_id = left(post_id, length(post_id) - 3)
    WHERE language = 'zh'
      AND post_id LIKE '%-zh'
      AND NOT EXISTS (
        SELECT 1 FROM daily_stats other
        WHERE other.post_id = left(daily_stats.post_id, length(daily_stats.post_id) - 3)
          AND other.language = 'zh'
          AND other.date = daily_stats.date
      )
    RETURNING post_id
  `);
  console.log("daily renamed:", dailyRenamed.length);

  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e.message);
  process.exit(1);
});
