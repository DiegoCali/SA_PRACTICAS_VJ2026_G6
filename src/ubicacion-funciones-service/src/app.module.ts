import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ciudad } from './ciudad/entities/ciudad.entity';
import { CiudadModule } from './ciudad/ciudad.module';
import { Cine } from './cine/entities/cine.entity';
import { CineModule } from './cine/cine.module';
import { Sala } from './sala/entities/sala.entity';
import { Funcion } from './funcion/entities/funcion.entity';
import { FuncionModule } from './funcion/funcion.module';
import { UbicacionFuncionesController } from './ubicacion-funciones.controller';
import { SchemaInitService } from './schema-init.service';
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
      database: process.env.DB_NAME ?? 'ubicacion_funciones_db',
      entities: [Ciudad, Cine, Sala, Funcion],
      synchronize: false,
    }),
    CiudadModule,
    CineModule,
    FuncionModule,
    HealthModule,
  ],
  controllers: [UbicacionFuncionesController],
  providers: [SchemaInitService],
})
export class AppModule {}
