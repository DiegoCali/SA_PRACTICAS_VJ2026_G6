FROM node:20-alpine AS builder

WORKDIR /app

COPY src/admin-service/package.json ./
RUN npm install

COPY src/admin-service/ .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY src/admin-service/package.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY src/protobufs/admin-service.proto /app/dist/proto/admin-service.proto

EXPOSE 50056

CMD ["node", "dist/main"]
