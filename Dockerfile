FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY . .
RUN npm ci && npx prisma generate --schema server/prisma/schema.prisma && npm run build
CMD ["npm","start"]
