import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cine } from './entities/cine.entity';
import { CineService } from './cine.service';
import { Funcion } from '../funcion/entities/funcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cine, Funcion])],
  providers: [CineService],
  exports: [CineService],
})
export class CineModule {}
