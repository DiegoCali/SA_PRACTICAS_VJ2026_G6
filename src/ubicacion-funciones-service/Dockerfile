FROM node:20-alpine AS builder

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm ci

COPY src/ubicacion-funciones-service/ .

RUN npm run build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/ubicacion-funciones-service.proto ./dist/proto/ubicacion-funciones-service.proto
COPY src/protobufs/peliculas-categoria-service.proto ./dist/proto/peliculas-categoria-service.proto

EXPOSE 3001 50051

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3001/health || exit 1

CMD ["node", "dist/main"]
