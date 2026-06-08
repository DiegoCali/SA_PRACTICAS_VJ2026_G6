FROM node:20-alpine AS builder

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm install

COPY src/ubicacion-funciones-service/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/ubicacion-funciones-service.proto ./dist/proto/ubicacion-funciones-service.proto
COPY src/protobufs/peliculas-categoria-service.proto ./dist/proto/peliculas-categoria-service.proto

EXPOSE 3001 50051

CMD ["node", "dist/main"]
