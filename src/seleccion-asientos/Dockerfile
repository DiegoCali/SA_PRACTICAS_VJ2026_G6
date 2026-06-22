FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/seleccion-asientos/package.json src/seleccion-asientos/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY src/seleccion-asientos/ .

RUN pnpm build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY src/seleccion-asientos/package.json src/seleccion-asientos/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY src/protobufs/reserva.proto /app/protobufs/reserva.proto

ENV HTTP_PORT=3001
ENV GRPC_PORT=50051

EXPOSE 3001 50051

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3001/health || exit 1

CMD ["node", "dist/src/main"]
