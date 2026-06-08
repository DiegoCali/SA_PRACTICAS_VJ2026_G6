import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Funcion } from './entities/funcion.entity';
import { FuncionService } from './funcion.service';
import { resolveProtoPath } from '../utils/proto-resolver';

@Module({
  imports: [
    TypeOrmModule.forFeature([Funcion]),
    ClientsModule.register([
      {
        name: 'PELICULAS_CATEGORIA_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'peliculas_categoria',
          protoPath: resolveProtoPath('peliculas-categoria-service.proto'),
          url: `${process.env.PELICULAS_CATEGORIA_SERVICE_HOST ?? 'localhost'}:${process.env.PELICULAS_CATEGORIA_SERVICE_GRPC_PORT ?? 50053}`,
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  providers: [FuncionService],
  exports: [FuncionService],
})
export class FuncionModule {}
