FROM node:24-alpine AS server
WORKDIR /srv
COPY . .
RUN set -e; \
    npm ci --include=dev --no-audit; \
    npx prisma generate --schema server/prisma/schema.prisma; \
    npm run build; \
    npm prune --omit=dev --no-audit; \
    npm cache clean --force
CMD ["npm","start"]

FROM nginx:alpine AS client
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=server /srv/client/dist/ /usr/share/nginx/html/

# Railway builds the final stage. Compose explicitly selects server and client.
FROM server AS railway
ENV NODE_ENV=production TRUST_PROXY_HOPS=1
CMD ["sh","scripts/start-hosted.sh"]
