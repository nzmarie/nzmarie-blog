import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { comments } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/server";
import {
  approveComment,
  deleteComment,
  listComments,
} from "@/lib/db/queries";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId") || undefined;
    const language = searchParams.get("language") || undefined;

    const rows = await listComments({ postId, language });

    return NextResponse.json(
      rows.map((comment) => ({
        id: comment.id,
        postId: comment.postId,
        authorName: comment.authorname,
        authorEmail: comment.authoremail,
        content: comment.content,
        is_anonymous: comment.isAnonymous ?? false,
        status: comment.status ?? "pending",
        createdAt: (comment.createdAt ?? new Date()).toISOString(),
        language: comment.language ?? "en",
      }))
    );
  } catch (error) {
    console.error("Admin comments GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { id, status } = await request.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Comment id is required" },
        { status: 400 }
      );
    }

    if (status !== "approved" && status !== "pending") {
      return NextResponse.json(
        { error: "Status must be approved or pending" },
        { status: 400 }
      );
    }

    let ok: boolean;
    if (status === "approved") {
      ok = await approveComment(id);
    } else {
      const [updated] = await db
        .update(comments)
        .set({ status })
        .where(eq(comments.id, id))
        .returning();
      ok = Boolean(updated);
    }

    if (!ok) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("Admin comments PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update comment" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const id = new URL(request.url).searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Comment ID is required" },
        { status: 400 }
      );
    }

    const deleted = await deleteComment(id);
    if (!deleted) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin comments DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
