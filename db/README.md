# Database Scripts

This directory contains the SQL bootstrap script for the blog database.

## init_cockroachdb.sql

**Purpose**: Create all tables required by the blog on CockroachDB.
**When to use**: First-time setup, or to verify an existing cluster matches the expected schema.

**Tables created**:

| Table | Purpose |
|-------|---------|
| `users` | Admin and author accounts (Google login identities) |
| `comments` | Reader comments per post per language |
| `post_stats` | Aggregate views / likes / AI usage counters per post per language |
| `daily_stats` | Per-day counters used by analytics |
| `feature_toggles` | Site-wide feature switches (single row with `scope = 'site'`) |

The script is idempotent (`IF NOT EXISTS` everywhere) and seeds the default
site-wide feature toggles row.

## Usage

Option A — CockroachDB Cloud SQL shell:

```bash
cockroach sql --url "$DATABASE_URL" < db/init_cockroachdb.sql
```

Option B — Drizzle Kit (recommended for schema changes tracked in git):

```bash
npm run db:push
```

## Notes

- Supabase is decommissioned. The legacy `init_nzmarie_final.sql` and
  `reset_and_update_all_nzmarie_posts.sql` scripts were removed together with
  all Supabase runtime code.
- Blog article content stays in markdown files under `lib/post/en` and
  `lib/post/zh`; only engagement data lives in the database.
