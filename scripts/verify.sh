#!/usr/bin/env bash
set -euo pipefail
# The API and its worker must never consume events from the integration database.
: "${TEST_DATABASE_URL:?Provide a seeded disposable PostgreSQL URL distinct from the running API}"
node --env-file-if-exists=.env --input-type=module - <<'JS'
const test=new URL(process.env.TEST_DATABASE_URL)
const app=new URL(process.env.DATABASE_URL)
if(test.pathname===app.pathname || !test.pathname.toLowerCase().includes("test"))throw Error("Use a dedicated database with test in its name")
JS
npm run lint
npm run contracts:check
npm run build
(
  export DATABASE_URL="$TEST_DATABASE_URL"
  npm run db
  npm run seed
  TEST_DB=1 npm test
)
