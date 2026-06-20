import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { resolveProtoPath } from '../utils/proto-resolver';
import { ComprasController } from './compras.controller';
import { ComprasService } from './compras.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'COMPRA_BOLETOS_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'compra_boletos',
          protoPath: resolveProtoPath('compra-boletos-service.proto'),
          url: `${process.env.COMPRA_BOLETOS_SERVICE_HOST || 'localhost'}:${process.env.COMPRA_BOLETOS_SERVICE_GRPC_PORT || 50054}`,
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  controllers: [ComprasController],
  providers: [ComprasService],
  exports: [ComprasService],
})
export class ComprasModule {}
