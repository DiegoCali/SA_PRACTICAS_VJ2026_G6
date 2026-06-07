import { Module } from '@nestjs/common';
import { UbicacionModule } from './ubicacion/ubicacion.module';
import { PeliculasModule } from './peliculas/peliculas.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [UbicacionModule, PeliculasModule, AuthModule],
})
export class AppModule {}
