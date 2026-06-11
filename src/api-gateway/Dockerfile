FROM node:20-alpine AS builder

WORKDIR /app

COPY src/api-gateway/package*.json ./
RUN npm install

COPY src/api-gateway/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/api-gateway/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/ubicacion-funciones-service.proto /app/dist/proto/ubicacion-funciones-service.proto
COPY src/protobufs/peliculas-categoria-service.proto /app/dist/proto/peliculas-categoria-service.proto
COPY src/protobufs/auth-service.proto /app/dist/proto/auth-service.proto
COPY src/protobufs/compra-boletos-service.proto /app/dist/proto/compra-boletos-service.proto
COPY src/protobufs/reserva.proto /app/dist/proto/reserva.proto
COPY src/protobufs/admin-service.proto /app/dist/proto/admin-service.proto

EXPOSE 3000

CMD ["node", "dist/main"]
