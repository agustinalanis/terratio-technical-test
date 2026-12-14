# El contexto de build es la raíz del repo, así está disponible el lockfile del workspace.
FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY api/package.json api/
RUN pnpm install --frozen-lockfile --filter api
COPY api api
RUN pnpm --filter api build && pnpm --filter api deploy --prod --legacy /out

FROM node:24-alpine
WORKDIR /app
COPY --from=build /out ./
COPY api/migrations migrations
COPY api/data data
ENV NODE_ENV=production
EXPOSE 4000
# No corre como root
USER node
# Las migraciones y el seed de lotes corren en cada arranque; los dos se pueden repetir sin problema.
CMD ["sh", "-c", "node node_modules/node-pg-migrate/bin/node-pg-migrate.js up && node dist/db/seed.js && exec node dist/main.js"]
