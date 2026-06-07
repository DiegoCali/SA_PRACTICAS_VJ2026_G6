import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { UbicacionController } from './ubicacion.controller';
import { UbicacionService } from './ubicacion.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'UBICACION_FUNCIONES_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'ubicacion_funciones',
          protoPath: join(__dirname, '..', 'proto', 'ubicacion-funciones-service.proto'),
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
