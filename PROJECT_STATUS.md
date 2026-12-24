# Krikbuzz Live development release

Partial implementation. PRD, frontend_design, cricket_rules and API/socket contracts record target behavior. Read this matrix for actual coverage. No original reference imagery was provided.

|Goal|Implemented path|Verification|Remaining work|
|---|---|---|---|
|M1|users, sessions → /auth/register, login, refresh, logout, me → /login and /register|integration and Chromium|reset, password changes, profile fields, session management UI|
|M2|teams.xi, matches → POST /admin/teams, /admin/matches → /admin/matches|integration fixture, dashboard smoke|full master-data CRUD, formal toss, squad eligibility and wizard|
|M3|matches.state, deliveries, commands, outbox → /admin/simulation/:id/:action → match:updated|unit replay and concurrent advances|Test cricket, full dismissal model, custom quotas, job retry cap and restart testing|
|M4|/matches/:id → eight tabs under /matches/:id|Chromium checks at 390, 768 and 1440|partnerships, fall of wickets, richer commentary, statistics, cursor paging|
|M5|questions, picks, points → /predictions/:id/submissions → prediction tab and /leaderboard|integration deadline, duplicates and settlement|other prediction types, analytics, own rank, private result events|
|M6|messages, saved → /chat/rooms/:id/messages and /me/dashboard → /chat and /fan/dashboard|two-browser chat|reactions, reports, mute, notifications, team/player favorites|
|M7|Vite SPA → Express and PostgreSQL with Prisma migrations and pg queries|strict type check, build and browser smoke|full OpenAPI, role-specific socket rooms, accessibility audit, lint setup, complete route and security coverage|

Additional scope includes original SVG, two homepage carousels, theme, news drafts and publishing, account suspension and command logs. AI is disabled. Advanced analytics, complete CMS, UI library parity, all responsive states and production hardening remain open. No pixel comparison was possible.

The reduced schema stores XIs in arrays, the live projection and RNG in matches.state and immutable-by-application delivery records in deliveries.ball. Teams → matches → deliveries and matches → questions → picks → points are the primary history chains. No database-level protection against direct ledger edits. Use only trusted database roles. No real scores or monetary rewards.
