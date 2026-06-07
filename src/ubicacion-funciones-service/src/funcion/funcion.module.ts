import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Funcion } from './entities/funcion.entity';
import { FuncionService } from './funcion.service';

@Module({
  imports: [TypeOrmModule.forFeature([Funcion])],
  providers: [FuncionService],
  exports: [FuncionService],
})
export class FuncionModule {}
