#!/bin/sh
set -eu
: "${DATABASE_URL:?Connect PostgreSQL before deployment}"
: "${JWT_SECRET:?Set a random JWT_SECRET of at least 32 characters}"
node --import tsx --input-type=module -e 'import {readEnvironment} from "./server/src/environment.ts"; const env=readEnvironment(process.env); console.log("Frontend origin",env.ORIGIN,"Serve client",env.SERVE_CLIENT)'
npm run db
if [ "${SEED_DEMO:-false}" = true ]; then
  npm run seed
fi
exec node --import tsx server/src/server.ts
