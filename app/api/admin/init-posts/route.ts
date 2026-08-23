import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { initPostsForLanguage } from "@/lib/db/initPosts";

export async function POST() {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const english = await initPostsForLanguage("en");
    const chinese = await initPostsForLanguage("zh");

    return NextResponse.json({
      success: true,
      message: `Initialized ${english.total} English and ${chinese.total} Chinese posts`,
      results: [...english.results, ...chinese.results],
      totalEnglish: english.total,
      totalChinese: chinese.total,
    });
  } catch (error) {
    console.error("Failed to initialize posts:", error);
    return NextResponse.json(
      { error: "Failed to initialize posts" },
      { status: 500 }
    );
  }
}
