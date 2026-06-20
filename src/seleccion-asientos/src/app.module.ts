import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ReservaController } from './reserva.controller';
import { ReservaModule } from './reserva/reserva.module';
import { Reserva } from './reserva/entities/reserva.entity';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { SchemaInitService } from './schema-init.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USER', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_NAME', 'seleccion_asientos_db'),
        entities: [Reserva],
        synchronize: false,
        logging: true,
      }),
      inject: [ConfigService],
    }),
    ReservaModule,
    RabbitMQModule,
  ],
  controllers: [ReservaController],
  providers: [SchemaInitService],
})
export class AppModule {}
