import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AdminPeliculasController } from './admin-peliculas.controller';
import { PeliculasController } from './peliculas.controller';
import { PeliculasService } from './peliculas.service';
import { resolveProtoPath } from '../utils/proto-resolver';

@Module({
  imports: [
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
  controllers: [PeliculasController, AdminPeliculasController],
  providers: [PeliculasService],
  exports: [PeliculasService],
})
export class PeliculasModule {}
