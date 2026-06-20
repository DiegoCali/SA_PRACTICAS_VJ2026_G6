import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { resolveProtoPath } from '../utils/proto-resolver';
import { SeleccionController } from './seleccion.controller';
import { SeleccionService } from './seleccion.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SELECCION_ASIENTOS_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'reserva',
          protoPath: resolveProtoPath('reserva.proto'),
          url: `${process.env.SELECCION_ASIENTOS_HOST || 'localhost'}:${process.env.SELECCION_ASIENTOS_GRPC_PORT || 50055}`,
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  controllers: [SeleccionController],
  providers: [SeleccionService],
  exports: [SeleccionService],
})
export class SeleccionModule {}
