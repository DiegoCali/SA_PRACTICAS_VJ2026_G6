FROM node:20-alpine AS builder

WORKDIR /app

COPY src/auth/package*.json ./
RUN npm install

COPY src/auth/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/auth/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/auth-service.proto /app/dist/proto/auth-service.proto

EXPOSE 3002

CMD ["node", "dist/main"]
