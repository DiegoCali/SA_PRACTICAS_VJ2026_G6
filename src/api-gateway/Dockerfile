FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/api-gateway/package.json src/api-gateway/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY src/api-gateway/ .

RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/api-gateway/package.json src/api-gateway/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/ubicacion-funciones-service.proto /app/dist/proto/ubicacion-funciones-service.proto
COPY src/protobufs/peliculas-categoria-service.proto /app/dist/proto/peliculas-categoria-service.proto
COPY src/protobufs/auth-service.proto /app/dist/proto/auth-service.proto
COPY src/protobufs/compra-boletos-service.proto /app/dist/proto/compra-boletos-service.proto
COPY src/protobufs/reserva.proto /app/dist/proto/reserva.proto
COPY src/protobufs/admin-service.proto /app/dist/proto/admin-service.proto

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3000/health || exit 1

CMD ["node", "dist/main"]
