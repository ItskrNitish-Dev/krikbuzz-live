FROM node:24-alpine AS server
WORKDIR /srv
COPY package*.json ./
COPY server/package.json server/
COPY client/package.json client/
COPY packages/contracts/package.json packages/contracts/
RUN --mount=type=secret,id=network_ca if [ -f /run/secrets/network_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/network_ca; fi; npm ci --no-audit && npm cache clean --force
COPY . .
RUN --mount=type=secret,id=network_ca if [ -f /run/secrets/network_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/network_ca; fi; npx prisma generate --schema server/prisma/schema.prisma && npm run build
CMD ["npm","start"]

FROM nginx:alpine AS client
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=server /srv/client/dist/ /usr/share/nginx/html/
