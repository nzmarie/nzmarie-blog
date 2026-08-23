import { and, desc, eq, sql, count } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { db } from "./index";
import {
  users,
  comments,
  postStats,
  dailyStats,
  featureToggles,
} from "./schema";

export type DbUser = typeof users.$inferSelect;
export type DbComment = typeof comments.$inferSelect;
export type DbPostStat = typeof postStats.$inferSelect;

function n(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export async function listUsers(): Promise<DbUser[]> {
  return db.select().from(users).orderBy(users.createdAt);
}

export async function getUserByEmail(email: string): Promise<DbUser | null> {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  return rows[0] ?? null;
}

export async function createUser(data: {
  email: string;
  name: string;
  role?: "admin" | "user";
}): Promise<DbUser> {
  const [user] = await db
    .insert(users)
    .values({
      email: data.email.toLowerCase(),
      name: data.name,
      role: data.role ?? "user",
      languagepreferences: "both",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { name: data.name, updatedAt: new Date() },
    })
    .returning();
  return user;
}

export async function upsertGoogleUser(data: {
  email: string;
  name: string;
  picture?: string | null;
  role: "admin" | "user";
}): Promise<DbUser> {
  const [user] = await db
    .insert(users)
    .values({
      email: data.email.toLowerCase(),
      name: data.name,
      role: data.role,
      avatarurl: data.picture ?? null,
      languagepreferences: "both",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: data.name,
        role: data.role,
        avatarurl: data.picture ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();
  return user;
}

export async function updateUserRole(
  id: string,
  role: "admin" | "user"
): Promise<DbUser | null> {
  const [user] = await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return user ?? null;
}

export async function deleteUser(id: string): Promise<boolean> {
  const result = await db.delete(users).where(eq(users.id, id)).returning();
  return result.length > 0;
}

export async function getPostStat(postId: string, language: string) {
  const rows = await db
    .select()
    .from(postStats)
    .where(and(eq(postStats.postId, postId), eq(postStats.language, language)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getAllPostStats(language?: string) {
  const base = db.select().from(postStats);
  if (language) {
    return base.where(eq(postStats.language, language)).orderBy(postStats.postId);
  }
  return base.orderBy(postStats.language, postStats.postId);
}

type StatField =
  | "views"
  | "likes"
  | "aiQuestions"
  | "aiSummaries"
  | "commentCount";

const statColumns: Record<StatField, AnyPgColumn> = {
  views: postStats.views,
  likes: postStats.likes,
  aiQuestions: postStats.aiQuestions,
  aiSummaries: postStats.aiSummaries,
  commentCount: postStats.commentCount,
};

export async function incrementPostStats(
  postId: string,
  title: string,
  language: string,
  field: StatField,
  amount = 1
) {
  const values = {
    postId,
    language,
    ...(title ? { title } : {}),
    [field]: amount,
  };

  const [row] = await db
    .insert(postStats)
    .values(values)
    .onConflictDoUpdate({
      target: [postStats.postId, postStats.language],
      set: {
        [field]: sql`COALESCE(${statColumns[field]}, 0) + ${amount}`,
      },
    })
    .returning();
  return row;
}

export async function initPostStat(
  postId: string,
  title: string,
  language: string
) {
  const existing = await getPostStat(postId, language);
  if (existing) {
    if (!existing.title || existing.title !== title) {
      await db
        .update(postStats)
        .set({ title })
        .where(eq(postStats.id, existing.id));
      return { status: "updated" as const };
    }
    return { status: "exists" as const };
  }
  await db.insert(postStats).values({ postId, title, language });
  await ensureDailyStat(postId, language);
  return { status: "created" as const };
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function ensureDailyStat(
  postId: string,
  language: string,
  dateValue = today()
) {
  const [row] = await db
    .insert(dailyStats)
    .values({ postId, date: dateValue, language })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}

const dailyColumns = {
  views: dailyStats.views,
  likes: dailyStats.likes,
  comments: dailyStats.comments,
  aiQuestions: dailyStats.aiQuestions,
  aiSummaries: dailyStats.aiSummaries,
};

export type DailyAction = keyof typeof dailyColumns;

export async function incrementDailyStats(
  postId: string,
  language: string,
  action: DailyAction,
  dateValue = today()
) {
  const values = {
    postId,
    date: dateValue,
    language,
    [action]: 1,
  };

  await db
    .insert(dailyStats)
    .values(values)
    .onConflictDoUpdate({
      target: [dailyStats.postId, dailyStats.date, dailyStats.language],
      set: {
        [action]: sql`COALESCE(${dailyColumns[action]}, 0) + 1`,
      },
    });
}

export async function listRecentDailyStats(limit = 120) {
  return db.select().from(dailyStats).orderBy(desc(dailyStats.date)).limit(limit);
}

export async function listComments(options: {
  postId?: string;
  language?: string;
  approvedOnly?: boolean;
}) {
  const filters = [];
  if (options.postId) filters.push(eq(comments.postId, options.postId));
  if (options.language) filters.push(eq(comments.language, options.language));
  if (options.approvedOnly) filters.push(eq(comments.status, "approved"));

  const query = db.select().from(comments);
  if (filters.length > 0) {
    return query.where(and(...filters)).orderBy(desc(comments.createdAt));
  }
  return query.orderBy(desc(comments.createdAt));
}

export async function createComment(data: {
  postId: string;
  authorName: string | null;
  authorEmail: string | null;
  content: string;
  isAnonymous: boolean;
  language: string;
  autoApprove: boolean;
}): Promise<DbComment> {
  const [row] = await db
    .insert(comments)
    .values({
      postId: data.postId,
      authorname: data.isAnonymous ? "Anonymous" : data.authorName,
      authoremail: data.isAnonymous ? null : data.authorEmail,
      content: data.content,
      isAnonymous: data.isAnonymous,
      language: data.language,
      status: data.autoApprove ? "approved" : "pending",
    })
    .returning();
  await incrementPostStats(data.postId, "", data.language, "commentCount");
  await incrementDailyStats(data.postId, data.language, "comments");
  return row;
}

export async function approveComment(id: string): Promise<boolean> {
  const result = await db
    .update(comments)
    .set({ status: "approved" })
    .where(eq(comments.id, id))
    .returning();
  return result.length > 0;
}

export async function deleteComment(id: string): Promise<boolean> {
  const result = await db.delete(comments).where(eq(comments.id, id)).returning();
  return result.length > 0;
}

export async function countComments(postId?: string, language?: string) {
  const filters = [];
  if (postId) filters.push(eq(comments.postId, postId));
  if (language) filters.push(eq(comments.language, language));
  const query = db.select({ value: count() }).from(comments);
  if (filters.length > 0) {
    const rows = await query.where(and(...filters));
    return n(rows[0]?.value);
  }
  const rows = await query;
  return n(rows[0]?.value);
}

export const TOGGLES_SCOPE = "site";

export interface SiteToggles {
  totalViews: boolean;
  totalLikes: boolean;
  totalComments: boolean;
  aiSummaries: boolean;
  aiQuestions: boolean;
  homeStatistics: boolean;
}

export const defaultToggles: SiteToggles = {
  totalViews: true,
  totalLikes: true,
  totalComments: true,
  aiSummaries: true,
  aiQuestions: true,
  homeStatistics: true,
};

export async function getToggles(): Promise<SiteToggles> {
  try {
    const rows = await db
      .select()
      .from(featureToggles)
      .where(eq(featureToggles.scope, TOGGLES_SCOPE))
      .limit(1);
    const row = rows[0];
    if (!row) return { ...defaultToggles };
    return {
      totalViews: row.totalViews ?? true,
      totalLikes: row.totalLikes ?? true,
      totalComments: row.totalComments ?? true,
      aiSummaries: row.aiSummaries ?? true,
      aiQuestions: row.aiQuestions ?? true,
      homeStatistics: row.homeStatistics ?? true,
    };
  } catch (error) {
    console.error("Failed to read toggles:", error);
    return { ...defaultToggles };
  }
}

export async function saveToggle(key: keyof SiteToggles, value: boolean) {
  const current = await getToggles();
  await db
    .insert(featureToggles)
    .values({
      userId: TOGGLES_SCOPE,
      scope: TOGGLES_SCOPE,
      ...current,
      [key]: value,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: featureToggles.scope,
      set: { [key]: value, updatedAt: new Date() },
    });
}
