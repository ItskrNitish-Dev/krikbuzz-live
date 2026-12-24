Tests: pure engine deterministic seed, legal/illegal balls, extras, strike rotation, wickets/free hit, quotas, over completion, innings/chase/tie/Test draw, replay invariants; DB integration concurrent worker, duplicate commands, rollback/outbox, restart, prediction deadline race, duplicate award, incomplete over, RBAC, token rotation, chat mute/report, news publishing; socket unauthorized rooms, dedupe/reconnect/gaps; E2E guest/fan/admin complete flow with two browser sessions observing live updates, all eight tabs, both carousels, mobile widths and themes. Run lint/typecheck/unit/integration/E2E/build; record actual commands/results, do not invent pass counts. Seed fixtures are clearly simulated; no mock endpoints in production. Include screenshots of homepage, match centre, fan dashboard, admin simulation at desktop/tablet/mobile if browser available; disclose if unavailable.

## Development run

- Dependencies installed via npm install. Prisma migrate deploy and seed succeeded on embedded PostgreSQL.
- npm run build passed strict TypeScript and Vite. Vite warned about ignored library use-client directives.
- TEST_DB=1 npm test passed 5 tests including Supertest and concurrent PostgreSQL writes. Use a fresh seeded test database without a running worker. Omit TEST_DB to skip the database test.
- With the local API and Vite running and the seeded administrator email and password exported, CHROMIUM=/usr/bin/chromium npx playwright test --workers=1 passed 3 tests. These create fan accounts and a message. Only run against disposable data.
- docker compose config --quiet passed. Docker daemon unavailable for service startup. Lint and full acceptance matrix outstanding.
