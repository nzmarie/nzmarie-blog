import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";

const allowedTables = ["comments", "post_stats", "daily_stats", "feature_toggles"] as const;

type AllowedTable = (typeof allowedTables)[number];

function isAllowedTable(value: string): value is AllowedTable {
  return (allowedTables as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const table = searchParams.get("table") ?? "";
    const action = searchParams.get("action") ?? "count";

    if (!isAllowedTable(table)) {
      return NextResponse.json(
        { error: `Unknown table: ${table}` },
        { status: 400 }
      );
    }

    if (action === "count") {
      const result = await db.execute<{ count: number | string }>(
        sql`SELECT COUNT(*)::int AS count FROM ${sql.identifier(table)}`
      );
      const raw = result[0]?.count ?? 0;
      return NextResponse.json({ table, count: Number(raw) || 0 });
    }

    if (action === "all") {
      const result = await db.execute(
        sql`SELECT * FROM ${sql.identifier(table)} ORDER BY 1 DESC LIMIT 100`
      );
      return NextResponse.json({ table, data: result });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    console.error("Database query error:", error);
    return NextResponse.json(
      { error: "Failed to query database" },
      { status: 500 }
    );
  }
}
