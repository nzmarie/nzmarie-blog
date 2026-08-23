import { NextRequest, NextResponse } from "next/server";
import { createComment, listComments } from "@/lib/db/queries";
import type { DbComment } from "@/lib/db/queries";

function serializeComment(comment: DbComment) {
  return {
    id: comment.id,
    postId: comment.postId,
    authorName: comment.authorname,
    authorEmail: comment.authoremail,
    content: comment.content,
    is_anonymous: comment.isAnonymous ?? false,
    status: comment.status ?? "pending",
    language: comment.language ?? "en",
    createdAt: (comment.createdAt ?? new Date()).toISOString(),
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

    const approvedOnly = process.env.NODE_ENV !== "development";
    const rows = await listComments({ postId, language, approvedOnly });

    return NextResponse.json(rows.map(serializeComment));
  } catch (error) {
    console.error("Error in GET /api/comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      postId,
      content,
      authorName,
      authorEmail,
      isAnonymous = false,
      language = "en",
    } = await request.json();

    if (!postId || !content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Post ID and content are required" },
        { status: 400 }
      );
    }

    const autoApprove = process.env.NODE_ENV === "development";

    const comment = await createComment({
      postId,
      content,
      authorName: typeof authorName === "string" ? authorName : null,
      authorEmail: typeof authorEmail === "string" ? authorEmail : null,
      isAnonymous: Boolean(isAnonymous),
      language,
      autoApprove,
    });

    return NextResponse.json(serializeComment(comment), { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/comments:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}
