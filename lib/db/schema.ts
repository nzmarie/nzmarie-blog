import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  date,
  bigint,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

const idColumn = () =>
  text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::STRING`);

const counter = (name: string) => bigint(name, { mode: "number" }).default(0);

export const users = pgTable(
  "users",
  {
    id: idColumn(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: text("role").notNull().default("user"),
    avatarurl: text("avatarurl"),
    languagepreferences: text("languagepreferences").notNull().default("both"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [uniqueIndex("users_email_key").on(t.email)]
);

export const comments = pgTable(
  "comments",
  {
    id: idColumn(),
    postId: text("post_id").notNull(),
    authorname: text("authorname"),
    authoremail: text("authoremail"),
    content: text("content").notNull(),
    isAnonymous: boolean("is_anonymous").default(false),
    language: text("language").default("en"),
    status: text("status").default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [
    index("idx_comments_post_language").on(t.postId, t.language),
    index("idx_comments_status").on(t.status),
  ]
);

export const postStats = pgTable(
  "post_stats",
  {
    id: idColumn(),
    postId: text("post_id").notNull(),
    title: text("title").default("Blog Post"),
    views: counter("views"),
    likes: counter("likes"),
    aiQuestions: counter("ai_questions"),
    aiSummaries: counter("ai_summaries"),
    commentCount: integer("comments").default(0),
    language: text("language").default("en"),
  },
  (t) => [uniqueIndex("post_stats_post_id_language_key").on(t.postId, t.language)]
);

export const dailyStats = pgTable(
  "daily_stats",
  {
    id: idColumn(),
    postId: text("post_id").notNull(),
    date: date("date").notNull(),
    views: counter("views"),
    likes: counter("likes"),
    aiQuestions: counter("ai_questions"),
    aiSummaries: counter("ai_summaries"),
    language: text("language").default("en"),
    userid: text("userid").default("nzlouis"),
    pageviews: counter("pageviews"),
    uniquevisitors: counter("uniquevisitors"),
    reads: counter("reads"),
    comments: counter("comments"),
  },
  (t) => [
    uniqueIndex("daily_stats_post_date_language_key").on(
      t.postId,
      t.date,
      t.language
    ),
    index("idx_daily_stats_date").on(t.date),
  ]
);

export const featureToggles = pgTable(
  "feature_toggles",
  {
    id: idColumn(),
    userId: text("user_id"),
    scope: text("scope"),
    totalViews: boolean("total_views").default(true),
    totalLikes: boolean("total_likes").default(true),
    totalComments: boolean("total_comments").default(true),
    aiSummaries: boolean("ai_summaries").default(true),
    aiQuestions: boolean("ai_questions").default(true),
    homeStatistics: boolean("home_statistics").default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [uniqueIndex("feature_toggles_scope_key").on(t.scope)]
);
