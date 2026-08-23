import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { countComments } from "@/lib/db/queries";
import { listPublished } from "@/lib/posts";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language");

    const languages: Array<"en" | "zh"> =
      language === "en" || language === "zh" ? [language] : ["en", "zh"];

    const allPosts = languages.flatMap((lang) =>
      listPublished(lang).map((post) => ({ post, language: lang }))
    );

    const postsWithCommentCounts = await Promise.all(
      allPosts.map(async ({ post, language: lang }) => ({
        id: post.id,
        post_id: post.id,
        title: post.title,
        language: lang,
        _count: { comments: await countComments(post.id, lang) },
      }))
    );

    return NextResponse.json(postsWithCommentCounts);
  } catch (error) {
    console.error("Failed to fetch comment counts:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
