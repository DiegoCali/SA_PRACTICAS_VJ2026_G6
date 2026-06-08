import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Compra } from './models/compra.model';
import { Pago } from './models/pago.model';
import { Boleto } from './models/boleto.model';
import { ComprasModule } from './modules/compras/compras.module';
import { PagosModule } from './modules/pagos/pagos.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { CacheModule } from './cache/cache.module';
import { Consumer } from './rabbitmq/consumer';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'password'),
        database: config.get('DB_NAME', 'compra_boletos_db'),
        entities: [Compra, Pago, Boleto],
        synchronize: false,
      }),
      inject: [ConfigService],
    }),
    CacheModule,
    RabbitMQModule,
    PagosModule,
    ComprasModule,
  ],
  providers: [Consumer],
})
export class AppModule {}
