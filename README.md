# Krikbuzz Live
Simulated cricket only. See PRD.md for target requirements and PROJECT_STATUS.md for shipped scope.

## Local development

Use Node 24, npm and PostgreSQL 17 or newer. These instructions are for a private development machine. Docker uses a local-only database password. Replace it before deploying.

1. Run `npm ci` and `cp .env.example .env`. Set JWT_SECRET to the output of `openssl rand -hex 32`. Optionally set ADMIN_EMAIL and ADMIN_PASSWORD (10–72 bytes) before seeding. Existing accounts are never promoted by seed.
2. Run `docker compose up -d db`. Alternatively run `node local.mjs` in its own terminal and replace the database URL suffix 5432/krikbuzz with 55432/postgres. Embedded PostgreSQL requires a non-root user.
3. Run `npm run db && npm run seed`. Start the API with `npm start` and run `npm run dev` in another terminal. Open http://localhost:5173. Keep ORIGIN identical to the browser origin.
4. Alternatively use `docker compose up --build` with .env configured to run all three development services. This path has only been configuration checked.

Open Matches and select a fixture. Register a fan and choose a run band on Prediction during the countdown. The admin console can start an upcoming fixture, change speed and advance innings. The seeded match runs automatically until the break. Use two separate browser profiles for simultaneous roles. See docs/screenshots for the four core views.

## Operations

One API process serves HTTP, sockets and the job loop. Use a persistent PostgreSQL volume. Stop writers before restoring a backup. Create one with `pg_dump -Fc "$DATABASE_URL" > backup.dump` using an exported connection string. Restore into a fresh database with `pg_restore -d "$NEW_DATABASE_URL" backup.dump`, point the API at it, run migrations and check /api/v1/health/ready. Due jobs are picked up on restart. Rollback preserves the prior snapshot. Failed jobs currently retry without a cap. Keep dumps out of Git.
