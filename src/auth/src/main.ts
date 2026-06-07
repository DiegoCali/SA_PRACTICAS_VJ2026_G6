import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const port = process.env.AUTH_SERVICE_GRPC_PORT ?? 50052;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(__dirname, 'proto', 'auth-service.proto'),
      loader: { keepCase: true },
      url: `0.0.0.0:${port}`,
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true }),
  );

  await app.listen();
  console.log(`Auth service running on gRPC port ${port}`);
}
bootstrap();
