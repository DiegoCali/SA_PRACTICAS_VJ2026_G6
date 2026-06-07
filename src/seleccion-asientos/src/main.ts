import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Validación global
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: false,
  }));
  
  // CORS
  app.enableCors();
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(` Servidor corriendo en http://localhost:${port}`);
  console.log(` Endpoints disponibles:`);
  console.log(`   GET    /api/v1/mapa?salaId=1&funcionId=1`);
  console.log(`   POST   /api/v1/seleccionar`);
  console.log(`   DELETE /api/v1/reservas/:reservaId`);
  console.log(`   GET    /api/v1/reservas/:reservaId`);
}
bootstrap();