import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { UbicacionController } from './ubicacion.controller';
import { UbicacionService } from './ubicacion.service';
import { resolveProtoPath } from '../utils/proto-resolver';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'UBICACION_FUNCIONES_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'ubicacion_funciones',
          protoPath: resolveProtoPath('ubicacion-funciones-service.proto'),
          url: `${process.env.UBICACION_FUNCIONES_SERVICE_HOST ?? 'localhost'}:${process.env.UBICACION_FUNCIONES_SERVICE_GRPC_PORT ?? 50051}`,
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  controllers: [UbicacionController],
  providers: [UbicacionService],
})
export class UbicacionModule {}
