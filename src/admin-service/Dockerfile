FROM node:20-alpine AS builder

WORKDIR /app

COPY src/admin-service/package*.json ./
RUN npm ci

COPY src/admin-service/ .

RUN npm run build

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY src/admin-service/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/admin-service.proto /app/dist/proto/admin-service.proto

EXPOSE 3004 50056

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3004/health || exit 1

CMD ["node", "dist/main"]
