# Krikbuzz Live release assessment

The development build supports end-to-end simulated cricket. The complete master brief has open acceptance criteria. The original PRD and frontend_design are target specifications. This table records what the code actually provides. Reference images were unavailable.

|Goal|Implemented workflow|Evidence|Remaining scope|
|---|---|---|---|
|M1|users, sessions and resets support fan registration, refresh rotation, logout, session revocation, suspension, preferences and password changes|account, integration and chat tests plus settings browser flow|external reset mail, avatars, usernames and more privacy controls|
|M2|teams, players, series and venues feed fixture creation. Upcoming matches allow versioned XI, captain, keeper, toss and schedule changes|lifecycle API and admin browser tests|full wizard, unrestricted roster transfers, richer player records, draft/abandonment workflows|
|M3|matches.state, deliveries, commands and outbox support T20, ODI, shortened matches and simplified Tests. Row locks serialize advances. Retry backoff stops after five failures|pure scoring tests, Test lifecycle and simultaneous worker calls|compound extras, additional dismissals, real Test scheduling, fault injection across process restarts|
|M4|all eight match tabs, figures, partnerships, fall of wickets, milestones, over totals, filters and commentary cursors|responsive navigation and ledger projection assertions|full editorial commentary, efficient incremental history on long matches, complete statistics charts|
|M5|questions, picks, points and notifications support over bands, match outcome, last innings bands, cancellation, deadlines, UTC periods and accuracy|race, duplicate, settlement and two-session browser tests|personal rank outside top 100, custom rewards and additional question formats|
|M6|authenticated room history, reports, moderation, mutes, applause, bookmarks, follows, favorites, inbox and read state|chat, account, socket and fan browser tests|per-room read markers, more reaction types, rich private event delivery|
|M7|strict TypeScript, lint, migrations, generated OpenAPI inventory, REST, Socket.IO subscriptions, Vite and Compose|see testing.md|complete per-operation response schemas, all named socket events, accessibility audit, deployment and recovery testing|

News supports draft creation, publication, unpublication and API edits. Basic analytics and admin activity are available. Ask AI uses Gemini or the OpenAI Responses API when configured and reports unavailable otherwise. No mail or AI credentials are bundled. The visual implementation uses custom CSS, React and original SVG art. Full UI library parity, every specified interaction and pixel validation remain outstanding.

## Operational boundaries

Use one API process. Prisma manages migrations and schema introspection, while parameterized pg queries perform runtime persistence. The application treats delivery rows as append-only. The database does not enforce full ledger immutability. Commands and prediction effects commit alongside their match changes. Other admin audit entries are best effort after a response. Rate limits are process-local. Use trusted TLS termination and configure network limits before public deployment.

The team directory uses an eleven-name array and a player registry. Selected match lineups keep a snapshot of names and order. A reserve may be selected for a fixture. The default selection uses the original eleven, with the first two slots serving as captain and keeper. Historical edits are restricted.
