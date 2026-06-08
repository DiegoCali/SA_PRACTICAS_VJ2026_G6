import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'compra_boletos',
      protoPath: join(__dirname, 'proto', 'compra-boletos-service.proto'),
      url: `0.0.0.0:${process.env.GRPC_PORT ?? 50054}`,
      loader: { keepCase: true },
    },
  });

  await app.startAllMicroservices();
  console.log(`Compra-Boletos gRPC: ${process.env.GRPC_PORT ?? 50054}`);
}

bootstrap();
