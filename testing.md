# Verification record

Use a separate database for isolated integration tests. Never run the simulation worker on the same database at the same time. When both ran against one database during verification, the outbox test observed nine pending events after the worker dispatched two. The isolated run found all eleven expected rows.

## Executed checks

|Command|Observed result|
|---|---|
|npm run lint|ESLint passed across client, server, contracts, tests and scripts. The explicit-any rule is off.|
|npm run contracts:check|Generated inventory matched 113 HTTP operations. This is a registry and schema drift check, not 113 HTTP tests.|
|npm run build|TypeScript strict check and Vite production build passed. Vite emitted library directive warnings.|
|TEST_DB=1 npm test|12 tests passed across six files on a separate seeded PostgreSQL database.|
|npx playwright test --workers=1|Six Chromium tests passed with admin credentials and independent browser contexts.|
|cat server/prisma/migrations/*/migration.sql followed by byte comparison with schema.sql|All four migrations matched the consolidated SQL.|
|Docker Compose build and startup|PostgreSQL 17 Alpine, API and nginx started. An existing test volume upgraded through migrations 003 and 004. Readiness succeeded and the players endpoint returned 66 entries through nginx.|

The Docker verification used an isolated Compose project, a host port override and a BuildKit CA certificate secret for the network proxy. Early builds hit certificate and storage errors. The successful build used a compact image with development dependencies removed. The final mobile header changes were built and checked separately in Vite preview.

## Test boundaries

- Engine cases cover illegal deliveries, free hits, replay, over changes, quotas, ties, time expiry, follow-on and fourth-innings targets.
- Integration cases exercise account recovery and replay, favorite ownership, chat retries, mutes, suspension, reports, socket authorization, duplicate commands, race conditions, toss and XI validation, a four-innings result, exact points and private alerts.
- Browser cases cover all eight tabs, theme changes, navigation, fan and admin dashboards, two-session chat, settings, favorites, search and the admin console. The live case creates a shortened fixture, starts the worker, submits a fan pick, waits for the first innings to end, checks the fan inbox and completes the chase. Use the default 15-second window when reproducing this case.
- Screenshots in docs/screenshots are viewport captures at widths 1440, 768 and 390. They are evidence of rendering, not an accessibility certification.
- No exhaustive load, security, cross-browser, external provider or infrastructure recovery certification was performed. See PROJECT_STATUS.md for the release boundaries.

## Hosting verification

The hosted entry point ran against PostgreSQL with seed enabled. All six Playwright workflows passed with the compiled SPA served by the API. A separate local HTTPS test used distinct frontend and backend origins, a local API forwarding proxy and direct Socket.IO. Chromium registered a fan, validated the HttpOnly Secure cookie, reloaded the dashboard, opened /matches and received WebSocket frames. Socket closure during browser teardown produced proxy disconnect messages. The 12 server tests passed after the scheduling changes. Railway and Vercel configuration objects were checked against their published JSON schemas. Provider-side builds, billing, real DNS and public traffic have not been tested.
