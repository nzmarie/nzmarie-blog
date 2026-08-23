import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { initPostsForLanguage } from "@/lib/db/initPosts";

export async function POST() {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { results, total } = await initPostsForLanguage("en");
    return NextResponse.json({
      success: true,
      message: `Initialized ${total} English posts`,
      results,
    });
  } catch (error) {
    console.error("Failed to initialize English posts:", error);
    return NextResponse.json(
      { error: "Failed to initialize English posts" },
      { status: 500 }
    );
  }
}
