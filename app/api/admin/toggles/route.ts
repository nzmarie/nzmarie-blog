import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { getToggles, saveToggle, SiteToggles } from "@/lib/db/queries";

export async function GET() {
  try {
    const toggles = await getToggles();
    return NextResponse.json(toggles);
  } catch (error) {
    console.error("Toggles GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch toggles" },
      { status: 500 }
    );
  }
}

const validKeys: Array<keyof SiteToggles> = [
  "totalViews",
  "totalLikes",
  "totalComments",
  "aiSummaries",
  "aiQuestions",
  "homeStatistics",
];

export async function PUT(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { key, value } = await request.json();

    if (!validKeys.includes(key) || typeof value !== "boolean") {
      return NextResponse.json(
        { error: "A valid feature key and boolean value are required" },
        { status: 400 }
      );
    }

    await saveToggle(key as keyof SiteToggles, value);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Toggles PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update toggle" },
      { status: 500 }
    );
  }
}
