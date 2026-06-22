import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true }),
  );

  const grpcPort = process.env.AUTH_SERVICE_GRPC_PORT ?? 50052;
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(__dirname, 'proto', 'auth-service.proto'),
      loader: { keepCase: true },
      url: `0.0.0.0:${grpcPort}`,
    },
  });

  await app.startAllMicroservices();

  const httpPort = process.env.AUTH_SERVICE_HTTP_PORT ?? 3002;
  await app.listen(httpPort);
  console.log(`Auth service running on HTTP port ${httpPort}, gRPC port ${grpcPort}`);
}
bootstrap();
