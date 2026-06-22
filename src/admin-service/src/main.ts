import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { resolveProtoPath } from './common/proto-resolver';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const grpcPort = process.env.GRPC_PORT ?? 50056;
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'admin',
      protoPath: resolveProtoPath('admin-service.proto'),
      url: `${process.env.GRPC_HOST ?? '0.0.0.0'}:${grpcPort}`,
      loader: { keepCase: true },
    },
  });

  await app.startAllMicroservices();

  const httpPort = process.env.HTTP_PORT ?? 3004;
  await app.listen(httpPort);
  console.log(`Admin Service running on HTTP port ${httpPort}, gRPC port ${grpcPort}`);
}
bootstrap();
