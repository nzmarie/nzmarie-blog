CREATE TABLE "comments" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::STRING NOT NULL,
	"post_id" text NOT NULL,
	"authorname" text,
	"authoremail" text,
	"content" text NOT NULL,
	"is_anonymous" boolean DEFAULT false,
	"language" text DEFAULT 'en',
	"status" text DEFAULT 'pending',
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "daily_stats" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::STRING NOT NULL,
	"post_id" text NOT NULL,
	"date" date NOT NULL,
	"views" bigint DEFAULT 0,
	"likes" bigint DEFAULT 0,
	"ai_questions" bigint DEFAULT 0,
	"ai_summaries" bigint DEFAULT 0,
	"language" text DEFAULT 'en',
	"userid" text DEFAULT 'nzlouis',
	"pageviews" bigint DEFAULT 0,
	"uniquevisitors" bigint DEFAULT 0,
	"reads" bigint DEFAULT 0,
	"comments" bigint DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE "feature_toggles" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::STRING NOT NULL,
	"user_id" text,
	"scope" text,
	"total_views" boolean DEFAULT true,
	"total_likes" boolean DEFAULT true,
	"total_comments" boolean DEFAULT true,
	"ai_summaries" boolean DEFAULT true,
	"ai_questions" boolean DEFAULT true,
	"home_statistics" boolean DEFAULT true,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "post_stats" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::STRING NOT NULL,
	"post_id" text NOT NULL,
	"title" text DEFAULT 'Blog Post',
	"views" bigint DEFAULT 0,
	"likes" bigint DEFAULT 0,
	"ai_questions" bigint DEFAULT 0,
	"ai_summaries" bigint DEFAULT 0,
	"comments" integer DEFAULT 0,
	"language" text DEFAULT 'en'
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::STRING NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT 'user' NOT NULL,
	"avatarurl" text,
	"languagepreferences" text DEFAULT 'both' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "idx_comments_post_language" ON "comments" USING btree ("post_id","language");--> statement-breakpoint
CREATE INDEX "idx_comments_status" ON "comments" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "daily_stats_post_date_language_key" ON "daily_stats" USING btree ("post_id","date","language");--> statement-breakpoint
CREATE INDEX "idx_daily_stats_date" ON "daily_stats" USING btree ("date");--> statement-breakpoint
CREATE UNIQUE INDEX "feature_toggles_scope_key" ON "feature_toggles" USING btree ("scope");--> statement-breakpoint
CREATE UNIQUE INDEX "post_stats_post_id_language_key" ON "post_stats" USING btree ("post_id","language");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_key" ON "users" USING btree ("email");