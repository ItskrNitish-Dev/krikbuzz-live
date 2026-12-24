#!/bin/sh
set -eu
: "${DATABASE_URL:?Connect PostgreSQL before deployment}"
: "${JWT_SECRET:?Set a random JWT_SECRET of at least 32 characters}"
if [ -z "${ORIGIN:-}" ]; then
  export ORIGIN="https://${RAILWAY_PUBLIC_DOMAIN:?Generate a public domain or set ORIGIN}"
  export SERVE_CLIENT=true
fi
npm run db
if [ "${SEED_DEMO:-false}" = true ]; then
  npm run seed
fi
exec node --import tsx server/src/server.ts
