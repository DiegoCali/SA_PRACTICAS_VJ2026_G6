import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true }),
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'ubicacion_funciones',
      protoPath: join(__dirname, 'proto', 'ubicacion-funciones-service.proto'),
      url: `${process.env.GRPC_HOST ?? '0.0.0.0'}:${process.env.GRPC_PORT ?? 50051}`,
      loader: { keepCase: true },
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.HTTP_PORT ?? 3001);
}
bootstrap();
