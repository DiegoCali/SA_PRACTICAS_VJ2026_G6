FROM node:22-alpine AS builder

WORKDIR /app

COPY src/compra-boletos-service/package.json src/compra-boletos-service/pnpm-lock.yaml ./
RUN corepack enable && \
    corepack prepare pnpm@10.12.4 --activate && \
    pnpm install --frozen-lockfile

COPY src/compra-boletos-service/ .
RUN pnpm build

FROM node:22-alpine

WORKDIR /app

COPY src/compra-boletos-service/package.json src/compra-boletos-service/pnpm-lock.yaml ./
RUN corepack enable && \
    corepack prepare pnpm@10.12.4 --activate && \
    pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/compra-boletos-service.proto /app/dist/proto/compra-boletos-service.proto

EXPOSE 50054

CMD ["node", "dist/main"]
