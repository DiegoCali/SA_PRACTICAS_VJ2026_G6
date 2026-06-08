import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { resolveProtoPath } from '../utils/proto-resolver';
import { SeleccionAsientosClient } from './seleccion-asientos.client';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SELECCION_ASIENTOS_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'reserva',
          protoPath: resolveProtoPath('reserva.proto'),
          url: `${process.env.SELECCION_ASIENTOS_HOST || 'localhost'}:${process.env.SELECCION_ASIENTOS_GRPC_PORT || 50051}`,
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  providers: [SeleccionAsientosClient],
  exports: [SeleccionAsientosClient],
})
export class GrpcModule {}
