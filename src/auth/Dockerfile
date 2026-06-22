FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/auth/package.json src/auth/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY src/auth/ .

RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/auth/package.json src/auth/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/auth-service.proto /app/dist/proto/auth-service.proto

EXPOSE 3002 50052

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3002/health || exit 1

CMD ["node", "dist/main"]
