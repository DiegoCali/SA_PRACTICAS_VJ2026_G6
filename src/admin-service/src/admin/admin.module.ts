import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Cine } from './entities/cine.entity';
import { Sala } from './entities/sala.entity';
import { Funcion } from './entities/funcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cine, Sala, Funcion])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
