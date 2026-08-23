import { NextRequest, NextResponse } from "next/server";
import {
  getPostStat,
  incrementPostStats,
  incrementDailyStats,
  DailyAction,
} from "@/lib/db/queries";

type StatField = "views" | "likes" | "aiQuestions" | "aiSummaries" | "commentCount";

const actionMap: Record<string, StatField> = {
  view: "views",
  like: "likes",
  ai_question: "aiQuestions",
  ai_summary: "aiSummaries",
  comment: "commentCount",
};

const dailyFromStat: Record<StatField, DailyAction> = {
  views: "views",
  likes: "likes",
  aiQuestions: "aiQuestions",
  aiSummaries: "aiSummaries",
  commentCount: "comments",
};

function serializeStat(stat: NonNullable<Awaited<ReturnType<typeof getPostStat>>>) {
  const num = (value: number | null | undefined) =>
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  return {
    post_id: stat.postId,
    title: stat.title ?? "",
    views: num(stat.views),
    likes: num(stat.likes),
    ai_questions: num(stat.aiQuestions),
    ai_summaries: num(stat.aiSummaries),
    comments: num(stat.commentCount),
    language: stat.language ?? "en",
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId");
    const language = searchParams.get("language") || "en";

    if (!postId) {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      );
    }

    const stat = await getPostStat(postId, language);
    if (!stat) {
      return NextResponse.json({
        post_id: postId,
        title: "",
        views: 0,
        likes: 0,
        ai_questions: 0,
        ai_summaries: 0,
        comments: 0,
        language,
      });
    }

    return NextResponse.json(serializeStat(stat));
  } catch (error) {
    console.error("Error in GET /api/stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}

async function applyAction(postId: string, language: string, action: string) {
  const field = actionMap[action];
  if (!field) return;
  await incrementPostStats(postId, "", language, field);
  await incrementDailyStats(postId, language, dailyFromStat[field]);
}

export async function POST(request: NextRequest) {
  try {
    const { postId, language = "en", action } = await request.json();

    if (!postId || typeof postId !== "string") {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      );
    }

    await applyAction(postId, language, action ?? "view");

    const stat = await getPostStat(postId, language);
    return NextResponse.json(stat ? serializeStat(stat) : { success: true });
  } catch (error) {
    console.error("Error in POST /api/stats:", error);
    return NextResponse.json(
      { error: "Failed to update stats" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { postId, language = "en" } = await request.json();

    if (!postId || typeof postId !== "string") {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      );
    }

    await incrementPostStats(postId, "", language, "likes");
    await incrementDailyStats(postId, language, "likes");

    const stat = await getPostStat(postId, language);
    return NextResponse.json(stat ? serializeStat(stat) : { success: true });
  } catch (error) {
    console.error("Error in PUT /api/stats:", error);
    return NextResponse.json(
      { error: "Failed to update likes" },
      { status: 500 }
    );
  }
}
