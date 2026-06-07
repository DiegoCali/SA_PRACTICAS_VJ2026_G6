import { Module } from '@nestjs/common';
import { UbicacionModule } from './ubicacion/ubicacion.module';
import { PeliculasModule } from './peliculas/peliculas.module';

@Module({
  imports: [UbicacionModule, PeliculasModule],
})
export class AppModule {}
