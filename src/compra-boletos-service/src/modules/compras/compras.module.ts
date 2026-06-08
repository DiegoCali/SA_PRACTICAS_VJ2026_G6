import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Compra } from '../../models/compra.model';
import { Pago } from '../../models/pago.model';
import { Boleto } from '../../models/boleto.model';
import { RabbitMQModule } from '../../rabbitmq/rabbitmq.module';
import { PagosModule } from '../pagos/pagos.module';
import { ComprasController } from './compras.controller';
import { ComprasService } from './compras.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Compra, Pago, Boleto]),
    RabbitMQModule,
    PagosModule,
  ],
  controllers: [ComprasController],
  providers: [ComprasService],
})
export class ComprasModule {}
