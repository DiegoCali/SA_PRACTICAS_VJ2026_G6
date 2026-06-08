import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pelicula } from './entities/pelicula.entity';
import { PeliculaService } from './pelicula.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pelicula])],
  providers: [PeliculaService],
  exports: [PeliculaService],
})
export class PeliculaModule {}
