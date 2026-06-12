import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { resolveProtoPath } from './common/proto-resolver';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'admin',
        protoPath: resolveProtoPath('admin-service.proto'),
        url: `${process.env.GRPC_HOST ?? '0.0.0.0'}:${process.env.GRPC_PORT ?? 50056}`,
        loader: { keepCase: true },
      },
    },
  );

  await app.listen();
  console.log(`Admin Service is running on port ${process.env.GRPC_PORT ?? 50056}`);
}
bootstrap();
