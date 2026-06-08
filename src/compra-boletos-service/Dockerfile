FROM node:20-alpine AS builder
WORKDIR /app
COPY src/compra-boletos-service/package*.json ./
RUN npm install
COPY src/compra-boletos-service/ .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY src/compra-boletos-service/package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY src/protobufs/compra-boletos-service.proto /app/dist/proto/compra-boletos-service.proto
COPY src/protobufs/reserva.proto /app/dist/proto/reserva.proto
COPY src/protobufs/ubicacion-funciones-service.proto /app/dist/proto/ubicacion-funciones-service.proto
EXPOSE 50054
CMD ["node", "dist/main"]
