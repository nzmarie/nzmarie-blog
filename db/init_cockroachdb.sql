CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::STRING,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  avatarurl TEXT,
  languagepreferences TEXT NOT NULL DEFAULT 'both',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (email);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::STRING,
  post_id TEXT NOT NULL,
  authorname TEXT,
  authoremail TEXT,
  content TEXT NOT NULL,
  is_anonymous BOOL DEFAULT false,
  language TEXT DEFAULT 'en',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_comments_post_language ON comments (post_id, language);
CREATE INDEX IF NOT EXISTS idx_comments_status ON comments (status);

CREATE TABLE IF NOT EXISTS post_stats (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::STRING,
  post_id TEXT NOT NULL,
  title TEXT DEFAULT 'Blog Post',
  views INT8 DEFAULT 0,
  likes INT8 DEFAULT 0,
  ai_questions INT8 DEFAULT 0,
  ai_summaries INT8 DEFAULT 0,
  comments INT DEFAULT 0,
  language TEXT DEFAULT 'en'
);
CREATE UNIQUE INDEX IF NOT EXISTS post_stats_post_id_language_key ON post_stats (post_id, language);

CREATE TABLE IF NOT EXISTS daily_stats (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::STRING,
  post_id TEXT NOT NULL,
  date DATE NOT NULL,
  views INT8 DEFAULT 0,
  likes INT8 DEFAULT 0,
  ai_questions INT8 DEFAULT 0,
  ai_summaries INT8 DEFAULT 0,
  language TEXT DEFAULT 'en',
  userid TEXT DEFAULT 'nzlouis',
  pageviews INT8 DEFAULT 0,
  uniquevisitors INT8 DEFAULT 0,
  reads INT8 DEFAULT 0,
  comments INT8 DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS daily_stats_post_date_language_key ON daily_stats (post_id, date, language);
CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats (date);

CREATE TABLE IF NOT EXISTS feature_toggles (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::STRING,
  user_id TEXT,
  scope TEXT,
  total_views BOOL DEFAULT true,
  total_likes BOOL DEFAULT true,
  total_comments BOOL DEFAULT true,
  ai_summaries BOOL DEFAULT true,
  ai_questions BOOL DEFAULT true,
  home_statistics BOOL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE feature_toggles ADD COLUMN IF NOT EXISTS scope TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS feature_toggles_scope_key ON feature_toggles (scope);

INSERT INTO feature_toggles (user_id, scope)
SELECT 'site', 'site'
WHERE NOT EXISTS (SELECT 1 FROM feature_toggles WHERE scope = 'site');

UPDATE feature_toggles
SET total_views = COALESCE(total_views, true),
    total_likes = COALESCE(total_likes, true),
    total_comments = COALESCE(total_comments, true),
    ai_summaries = COALESCE(ai_summaries, true),
    ai_questions = COALESCE(ai_questions, true),
    home_statistics = COALESCE(home_statistics, true)
WHERE scope = 'site';
