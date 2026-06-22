FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/ubicacion-funciones-service/package.json src/ubicacion-funciones-service/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY src/ubicacion-funciones-service/ .

RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/ubicacion-funciones-service/package.json src/ubicacion-funciones-service/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/ubicacion-funciones-service.proto ./dist/proto/ubicacion-funciones-service.proto
COPY src/protobufs/peliculas-categoria-service.proto ./dist/proto/peliculas-categoria-service.proto

EXPOSE 3001 50051

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3001/health || exit 1

CMD ["node", "dist/main"]
