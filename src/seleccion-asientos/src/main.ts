import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { GrpcServer } from './grpc/server';
import { ReservaService } from './services/reserva.service';
import { RabbitMQPublisher } from './rabbitmq/publisher';

async function bootstrap() {
  // ========== HTTP Server (solo para pruebas) ==========
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors();
  
  const httpPort = process.env.HTTP_PORT || 3001;
  await app.listen(httpPort);
  console.log(`✅ HTTP Server (pruebas) en http://localhost:${httpPort}`);

  // ========== gRPC Server (comunicación real) ==========
  const reservaService = app.get(ReservaService);
  const rabbitPublisher = app.get(RabbitMQPublisher);

  const grpcServer = new GrpcServer(reservaService, rabbitPublisher);
  const grpcPort = Number(process.env.GRPC_PORT) || 50051;
  await grpcServer.start(grpcPort);
  
  console.log('✅ Microservicio seleccion-asientos corriendo');
  console.log('   📡 gRPC: localhost:50051');
  console.log('   🌐 HTTP (pruebas): localhost:3001');
  console.log('   🐇 RabbitMQ: conectado');
}

bootstrap();