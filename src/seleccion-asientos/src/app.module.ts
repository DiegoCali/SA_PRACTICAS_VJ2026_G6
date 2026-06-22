import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ReservaController } from './reserva.controller';
import { ReservaModule } from './reserva/reserva.module';
import { Reserva } from './reserva/entities/reserva.entity';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { SchemaInitService } from './schema-init.service';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbPassword = configService.get<string>('DB_PASSWORD');
        if (!dbPassword) {
          throw new Error('DB_PASSWORD environment variable is required');
        }
        return {
          type: 'postgres',
          host: configService.get('DB_HOST', 'localhost'),
          port: configService.get('DB_PORT', 5432),
          username: configService.get('DB_USER', 'postgres'),
          password: dbPassword,
          database: configService.get('DB_NAME', 'seleccion_asientos_db'),
          entities: [Reserva],
          synchronize: false,
          logging: true,
        };
      },
      inject: [ConfigService],
    }),
    ReservaModule,
    RabbitMQModule,
    HealthModule,
  ],
  controllers: [ReservaController],
  providers: [SchemaInitService],
})
export class AppModule {}
