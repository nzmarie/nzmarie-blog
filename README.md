# NZMarie Blog

Bilingual (English / Chinese) blog built with Next.js 16, React 19, Tailwind CSS 4 and CockroachDB.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) + React 19 |
| Styling | Tailwind CSS 4 |
| Content | Markdown files in `lib/post/en` and `lib/post/zh` |
| Database | CockroachDB (PostgreSQL-compatible) via [Drizzle ORM](https://orm.drizzle.team) |
| Auth | Google OAuth sign-in with HMAC-signed session cookies |
| AI | Gemini API for summaries and article Q&A |

## Getting Started

```bash
npm install
cp .env.example .env   # fill in real values
npm run db:apply       # create/patch tables in CockroachDB
npm run db:seed        # seed admin user + post stats
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin) — sign in with an authorized Google account (`ADMIN_EMAIL`).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build (also used by Vercel) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (flat config, zero warnings policy) |
| `npm test` | Unit + data smoke tests |
| `npm run db:apply` | Apply `db/init_cockroachdb.sql` (idempotent schema ensure) |
| `npm run db:generate` / `db:migrate` | Drizzle Kit migration files |
| `npm run db:seed` | Seed admin user and post stats from markdown |
| `npm run db:studio` | Open Drizzle Studio |

## Authentication

- `/admin` uses Google OAuth. Only emails listed in `ADMIN_EMAIL` (comma separated)
  or users already present in the `users` table can sign in.
- Sessions are stateless: an HMAC-SHA256 signed cookie (`admin_session`) verified on
  every server request. Set a strong `AUTH_SECRET` in production.
- Admins manage additional accounts under **Management → Users** (add email, promote,
  demote, remove).

## Environment Variables

See [.env.example](./.env.example). Required for production:

- `DATABASE_URL` — CockroachDB connection string (`sslmode=require`)
- `ADMIN_EMAIL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`
- Google Cloud Console → OAuth client → add redirect URIs:
  - `https://YOUR_DOMAIN/api/auth/google/callback`
  - `http://localhost:3000/api/auth/google/callback`

## Deployment (Vercel)

1. Import the repository and set all environment variables from `.env.example`.
2. Add the production callback URL to the Google OAuth client.
3. Deploy — `vercel.json` pins the build command to `node scripts/build.mjs`.

## Documentation

Database migration details and architecture decisions:
[tasks/db/migration-to-cockroachdb.md](./tasks/db/migration-to-cockroachdb.md).
