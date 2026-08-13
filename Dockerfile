# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
# Generate the Prisma client before bundling (the schema has no url; generate
# does not connect to the database, so a placeholder url satisfies the config).
RUN DATABASE_URL="mysql://placeholder:placeholder@127.0.0.1:3306/db" npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build
# Drop dev dependencies so the runtime image ships production deps only.
RUN npm prune --omit=dev

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# Prisma files needed by `prisma migrate deploy` during the pre-deploy step.
COPY prisma.config.ts ./
COPY --from=build /app/prisma ./prisma

RUN mkdir -p uploads logs && chown -R node:node /app

USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/v1/health >/dev/null || exit 1

CMD ["node", "dist/server.js"]
