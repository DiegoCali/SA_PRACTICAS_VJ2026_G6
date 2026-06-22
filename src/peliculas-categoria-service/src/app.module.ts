import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pelicula } from './pelicula/entities/pelicula.entity';
import { PeliculaModule } from './pelicula/pelicula.module';
import { PeliculasCategoriaController } from './peliculas-categoria.controller';
import { RabbitModule } from './rabbit/rabbit.module';
import { HealthModule } from './health/health.module';

if (!process.env.DB_PASSWORD) {
  throw new Error('DB_PASSWORD environment variable is required');
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: parseInt(process.env.DB_PORT ?? '5432', 10),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME ?? 'peliculas_categoria_db',
      entities: [Pelicula],
      synchronize: false,
    }),
    PeliculaModule,
    RabbitModule,
    HealthModule,
  ],
  controllers: [PeliculasCategoriaController],
})
export class AppModule {}
