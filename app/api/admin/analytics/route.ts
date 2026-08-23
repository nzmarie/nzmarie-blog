import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import {
  getAllPostStats,
  listComments,
  listRecentDailyStats,
} from "@/lib/db/queries";
import { getBySlug, listPublished } from "@/lib/posts";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language");
    const aggregate = searchParams.get("aggregate");

    if (aggregate === "all") {
      const stats = await getAllPostStats(language ?? undefined);
      const num = (value: number | null | undefined) =>
        typeof value === "number" && Number.isFinite(value) ? value : 0;
      return NextResponse.json({
        totalViews: stats.reduce((sum, stat) => sum + num(stat.views), 0),
        totalLikes: stats.reduce((sum, stat) => sum + num(stat.likes), 0),
      });
    }

    if (aggregate === "single") {
      if (!language || (language !== "en" && language !== "zh")) {
        return NextResponse.json(
          { error: "Language required for single aggregate" },
          { status: 400 }
        );
      }

      const posts = listPublished(language);
      const stats = await getAllPostStats(language);

      return NextResponse.json(
        posts.map((post) => {
          const stat = stats.find((s) => s.postId === post.id);
          return {
            slug: post.slug,
            views: stat?.views ?? 0,
            likes: stat?.likes ?? 0,
          };
        })
      );
    }

    const [stats, totalCommentRows] = await Promise.all([
      getAllPostStats(),
      listComments({}),
    ]);

    const num = (value: number | null | undefined) =>
      typeof value === "number" && Number.isFinite(value) ? value : 0;

    const totals = {
      totalViews: stats.reduce((sum, stat) => sum + num(stat.views), 0),
      totalLikes: stats.reduce((sum, stat) => sum + num(stat.likes), 0),
      totalAiQuestions: stats.reduce(
        (sum, stat) => sum + num(stat.aiQuestions),
        0
      ),
      totalAiSummaries: stats.reduce(
        (sum, stat) => sum + num(stat.aiSummaries),
        0
      ),
      totalComments: totalCommentRows.length,
      totalPosts: listPublished("en").length + listPublished("zh").length,
      totalPostsEnglish: listPublished("en").length,
      totalPostsChinese: listPublished("zh").length,
    };

    const individualStats = await Promise.all(
      stats.map(async (stat) => {
        const lang = stat.language === "zh" ? "zh" : "en";
        const post = getBySlug(stat.postId, lang);
        const commentCount = totalCommentRows.filter(
          (comment) =>
            comment.postId === stat.postId && comment.language === stat.language
        ).length;
        return {
          postId: stat.postId,
          title: post?.title ?? "Unknown Post",
          language: stat.language ?? "en",
          views: num(stat.views),
          likes: num(stat.likes),
          aiQuestions: num(stat.aiQuestions),
          aiSummaries: num(stat.aiSummaries),
          comments: commentCount,
        };
      })
    );

    interface DailyAggregate {
      date: string;
      language: string;
      views: number;
      likes: number;
      comments: number;
      aiQuestions: number;
      aiSummaries: number;
    }

    const dailyRows = await listRecentDailyStats(120);
    const dailyMap: Record<string, DailyAggregate> = {};

    for (const row of dailyRows) {
      const date =
        typeof row.date === "string"
          ? row.date.slice(0, 10)
          : new Date(row.date).toISOString().slice(0, 10);
      const key = `${date}-${row.language ?? "en"}`;
      if (!dailyMap[key]) {
        dailyMap[key] = {
          date,
          language: row.language ?? "en",
          views: 0,
          likes: 0,
          comments: 0,
          aiQuestions: 0,
          aiSummaries: 0,
        };
      }
      dailyMap[key].views += num(row.views);
      dailyMap[key].likes += num(row.likes);
      dailyMap[key].comments += num(row.comments);
      dailyMap[key].aiQuestions += num(row.aiQuestions);
      dailyMap[key].aiSummaries += num(row.aiSummaries);
    }

    const dailyStats = Object.values(dailyMap).sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return a.language.localeCompare(b.language);
    });

    return NextResponse.json({
      totals,
      individualStats,
      dailyStats,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
