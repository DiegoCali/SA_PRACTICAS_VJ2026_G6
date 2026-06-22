FROM node:20-alpine AS builder

WORKDIR /app

COPY src/seleccion-asientos/package*.json ./
RUN npm ci

COPY src/seleccion-asientos/ .

RUN npm run build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY src/seleccion-asientos/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/reserva.proto /app/protobufs/reserva.proto

ENV HTTP_PORT=3001
ENV GRPC_PORT=50051

EXPOSE 3001 50051

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3001/health || exit 1

CMD ["node", "dist/src/main"]
