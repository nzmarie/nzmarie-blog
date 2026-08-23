import "dotenv/config";
import {
  listUsers,
  getToggles,
  getPostStat,
  incrementPostStats,
  countComments,
  listComments,
} from "../lib/db/queries";

async function main() {
  const users = await listUsers();
  console.log(
    "users:",
    users.map((u) => `${u.email}(${u.role})`)
  );

  const toggles = await getToggles();
  console.log("toggles:", toggles);

  const posts = await import("../lib/posts");
  const en = posts.listPublished("en")[0];
  const before = await getPostStat(en.id, "en");
  console.log("stat before:", en.id, before?.views, before?.likes);
  await incrementPostStats(en.id, en.title, "en", "views");
  const after = await getPostStat(en.id, "en");
  console.log("stat after view+1:", after?.views, "delta:", (after?.views ?? 0) - (before?.views ?? 0));

  const commentCount = await countComments();
  console.log("total comments:", commentCount);
  const latest = await listComments({ approvedOnly: false });
  console.log("latest comment:", latest[0]?.content?.slice(0, 60));

  process.exit(0);
}

main().catch((e) => {
  console.error("smoke failed:", e.message);
  process.exit(1);
});
