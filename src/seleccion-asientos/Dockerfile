FROM node:20-alpine AS builder

WORKDIR /app

COPY src/seleccion-asientos/package*.json ./
RUN npm ci

COPY src/seleccion-asientos/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/seleccion-asientos/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/reserva.proto /app/protobufs/reserva.proto

ENV HTTP_PORT=3001
ENV GRPC_PORT=50051

EXPOSE 3001 50051

CMD ["node", "dist/src/main"]
