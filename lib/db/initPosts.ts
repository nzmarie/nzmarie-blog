import { listPublished } from "@/lib/posts";
import { initPostStat } from "@/lib/db/queries";

export interface InitPostResult {
  postId: string;
  title: string;
  language: string;
  status: "created" | "exists" | "updated";
}

export async function initPostsForLanguage(
  language: "en" | "zh"
): Promise<{ results: InitPostResult[]; total: number }> {
  const posts = listPublished(language);
  const results: InitPostResult[] = [];

  for (const post of posts) {
    const { status } = await initPostStat(post.id, post.title, language);
    results.push({
      postId: post.id,
      title: post.title,
      language,
      status,
    });
  }

  return { results, total: posts.length };
}
