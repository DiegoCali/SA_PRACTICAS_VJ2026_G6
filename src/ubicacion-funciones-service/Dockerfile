FROM node:20-alpine AS builder

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm install

COPY src/ubicacion-funciones-service/ .
COPY src/protobufs/ubicacion-funciones-service.proto src/proto/ubicacion-funciones-service.proto

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/ubicacion-funciones-service/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3001 50051

CMD ["node", "dist/main"]
