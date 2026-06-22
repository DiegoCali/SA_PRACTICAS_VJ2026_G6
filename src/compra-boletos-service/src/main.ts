import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const grpcPort = process.env.GRPC_PORT ?? 50054;
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'compra_boletos',
      protoPath: join(__dirname, 'proto', 'compra-boletos-service.proto'),
      url: `0.0.0.0:${grpcPort}`,
      loader: { keepCase: true },
    },
  });

  await app.startAllMicroservices();

  const httpPort = process.env.HTTP_PORT ?? 3003;
  await app.listen(httpPort);
  console.log(`Compra-Boletos running on HTTP port ${httpPort}, gRPC port ${grpcPort}`);
}

bootstrap();
