FROM node:20-alpine AS builder

WORKDIR /app

COPY src/peliculas-categoria-service/package*.json ./
RUN npm install

COPY src/peliculas-categoria-service/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/peliculas-categoria-service/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/peliculas-categoria-service.proto ./dist/proto/peliculas-categoria-service.proto

EXPOSE 3002 50052

CMD ["node", "dist/main"]
