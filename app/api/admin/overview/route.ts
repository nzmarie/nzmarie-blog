import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { getAllPostStats } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const stats = await getAllPostStats();

    const overview = {
      en: { count: 0, views: 0, likes: 0 },
      zh: { count: 0, views: 0, likes: 0 },
    };

    for (const stat of stats) {
      const lang = stat.language === "zh" ? "zh" : "en";
      overview[lang].count += 1;
      overview[lang].views += typeof stat.views === "number" ? stat.views : 0;
      overview[lang].likes += typeof stat.likes === "number" ? stat.likes : 0;
    }

    return NextResponse.json(overview);
  } catch (error) {
    console.error("Failed to fetch overview:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
