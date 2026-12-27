# Krikbuzz Live
Simulated cricket only. See PRD.md for target requirements and PROJECT_STATUS.md for shipped scope.
See [Deployment](DEPLOYMENT.md) for Railway-only hosting or a Vercel frontend with Railway and PostgreSQL.


## Local development

Use Node 24, npm and PostgreSQL 17 or newer. These instructions are for a private development machine. Docker uses a local-only database password. Replace it before deploying.

1. Run `npm ci` and `cp .env.example .env`. Set JWT_SECRET to the output of `openssl rand -hex 32`. Optionally set ADMIN_EMAIL and ADMIN_PASSWORD (10–72 bytes) before seeding. Existing accounts are never promoted by seed.
2. Run `docker compose up -d db`. Alternatively run `node local.mjs` in its own terminal and replace the database URL suffix 5432/krikbuzz with 55432/postgres. Embedded PostgreSQL requires a non-root user.
3. Run `npm run db && npm run seed`. Start the API with `npm start` and run `npm run dev` in another terminal. Open http://localhost:5173. Keep ORIGIN identical to the browser origin.
4. Alternatively use `docker compose up --build` with .env configured to run PostgreSQL, the API and the compiled React client served by nginx. The Compose configuration is intended for local development only.

Open Matches and select a fixture. Register a fan and choose a run band on Prediction during the countdown. The admin console can start an upcoming fixture, change speed and advance innings. The seeded match runs automatically until the break. Use two separate browser profiles for simultaneous roles. See docs/screenshots for the four core views.

## Operations

One API process serves HTTP, sockets and the job loop. Use a persistent PostgreSQL volume. Stop writers before restoring a backup. Create one with `pg_dump -Fc "$DATABASE_URL" > backup.dump` using an exported connection string. Restore into a fresh database with `pg_restore -d "$NEW_DATABASE_URL" backup.dump`, point the API at it, run migrations and check /api/v1/health/ready. Due jobs are picked up on restart. Rollback preserves the prior snapshot. After five failed attempts the match pauses. Correct the issue, then use Resume in the admin console. Keep dumps out of Git.

## Verification and recovery

Run migrations after pulling changes. The four ordered migrations also appear in schema.sql. Do not run the consolidated schema on an already migrated database.

For development password reset, create a private directory outside this checkout with mode 0700 and set DEV_MAIL_DIR to its absolute path. Each reset message is a file visible only to the service account. Use its link within 20 minutes. Without this setting or in production, the API returns MAIL_UNAVAILABLE. There is no external mail delivery. Never expose this directory to a web server or commit it.

Run `npm run lint`, `npm run contracts:check`, `npm run build` and `npm test` to check the code, API inventory, compilation and pure scoring. For database tests, first create a disposable PostgreSQL database with "test" in its name. Export TEST_DATABASE_URL for it and run `scripts/verify.sh`. The script migrates and seeds that database. Keep background workers pointed elsewhere.

Use a separate seeded development instance for browser tests. Export ADMIN_EMAIL and ADMIN_PASSWORD matching the seed, CHROMIUM pointing to the installed executable and E2E_ORIGIN matching ORIGIN. Run `npx playwright test --workers=1`. The tests create real local accounts, chat messages and fixtures. Avoid using a production instance. Without the admin variables, the admin cases skip.

Check PROJECT_STATUS.md for release gaps and testing.md for actual run scope.
