# Krikbuzz Live architecture

A browser opens a React application through nginx (Compose) or Vite (development). The same host forwards /api and /socket.io to the Node application. Use a single Express process and a private PostgreSQL database. Terminate HTTPS before the public entry point.

```mermaid
flowchart LR
  Browser --> Proxy
  Proxy -->|HTTP| Express
  Proxy <-->|WebSocket| Socket.IO
  Express --> Services
  Worker --> Services
  Services --> Engine
  Services --> PostgreSQL
  PostgreSQL -->|pending events| Worker
  Worker --> Socket.IO
```

The browser holds its access JWT in memory and rotates a refresh cookie. Express resolves each protected request against an active user and session family. The WebSocket connection receives invalidations. Canonical data comes from REST. Only the server advances a match. See LLD.md for ordering and recovery.

## Storage

```mermaid
erDiagram
  users ||--o{ sessions : opens
  users ||--o| resets : requests
  users ||--o{ saved : saves
  users ||--o{ notifications : receives
  teams ||--o{ players : registers
  teams ||--o{ matches : participates
  series o|--o{ matches : groups
  venues o|--o{ matches : hosts
  matches ||--o{ commands : accepts
  matches ||--o{ deliveries : records
  matches ||--o{ outbox : queues
  matches ||--o{ questions : asks
  questions ||--o{ picks : receives
  users ||--o{ picks : submits
  picks ||--o| points : earns
  matches ||--o{ messages : hosts
  messages ||--o{ reactions : receives
  messages ||--o{ reports : flags
```

|Data|Purpose and retention|
|---|---|
|users, sessions, resets|Account, theme and preferences. Refresh and reset secrets are stored as hashes. Session rows track family and use.|
|teams, players, series, venues|Squad names, fixed positions, reserves, competition dates and ground metadata.|
|matches|Participant IDs, scheduled time, simulation speed, due time, failure count and state. JSON includes innings, legal-ball counts, toss, optional selection snapshots and RNG.|
|deliveries|One persisted delivery per advancing match version. Versions can skip because non-scoring commands increment the version too.|
|commands, outbox, audit|Idempotency records, transient pending notifications and admin actions. Commands persist after dispatch.|
|questions, picks, points|Immutable user choices and one credit per winning submission. Scores are aggregated on read.|
|messages, reactions, reports|Match chat history, applause and review records. Hiding retains the original message.|
|saved, favorite_players, favorite_teams, notifications|Owned subscriptions, favorites and inbox.|
|news, settings|Editorial content and the configured next-over window.|

The authoritative SQL is in server/prisma/migrations. schema.sql concatenates the ordered migrations. The Prisma schema is introspected from PostgreSQL. Runtime queries use pg and bound values.

## Source map

- client/src contains the router, API client, dashboard and match views.
- packages/contracts contains common Zod schemas and run bands.
- server/src/domain/cricket contains pure scoring and projection functions.
- server/src contains the HTTP handlers, setup transactions, simulation worker and Socket.IO bindings.
- server/prisma contains schema history and the seed entry point.
- scripts contains verification, contract generation and five-commit publishing.
- tests/e2e contains browser cases. Server cases live alongside server/src.
