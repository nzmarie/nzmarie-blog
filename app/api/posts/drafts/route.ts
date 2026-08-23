import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/server";
import { listDrafts } from "@/lib/posts";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized access to drafts" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";

  if (lang !== "en" && lang !== "zh") {
    return NextResponse.json({ error: "Invalid language" }, { status: 400 });
  }

  const drafts = listDrafts(lang);
  return NextResponse.json(drafts);
}
