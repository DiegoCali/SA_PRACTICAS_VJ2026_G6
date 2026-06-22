FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/admin-service/package.json src/admin-service/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY src/admin-service/ .

RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/admin-service/package.json src/admin-service/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/admin-service.proto /app/dist/proto/admin-service.proto

EXPOSE 3004 50056

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3004/health || exit 1

CMD ["node", "dist/main"]
