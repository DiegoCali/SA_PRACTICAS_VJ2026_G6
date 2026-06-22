FROM node:20-alpine AS builder

WORKDIR /app

COPY src/compra-boletos-service/package.json src/compra-boletos-service/pnpm-lock.yaml ./
RUN corepack enable && \
    corepack prepare pnpm@10.12.4 --activate && \
    pnpm install --frozen-lockfile

COPY src/compra-boletos-service/ .
RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY src/compra-boletos-service/package.json src/compra-boletos-service/pnpm-lock.yaml ./
RUN corepack enable && \
    corepack prepare pnpm@10.12.4 --activate && \
    pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/compra-boletos-service.proto /app/dist/proto/compra-boletos-service.proto

EXPOSE 3003 50054

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3003/health || exit 1

CMD ["node", "dist/main"]
