import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { SchemaInitService } from './common/schema-init.service';
import { HealthModule } from './health/health.module';

if (!process.env.DB_PASSWORD) {
  throw new Error('DB_PASSWORD environment variable is required');
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: parseInt(process.env.DB_PORT ?? '5433', 10),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME ?? 'ubicacion_funciones_db',
      autoLoadEntities: true,
      synchronize: false,
    }),
    AdminModule,
    HealthModule,
  ],
  providers: [SchemaInitService],
})
export class AppModule {}
