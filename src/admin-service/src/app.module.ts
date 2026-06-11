import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { SchemaInitService } from './schema-init.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: parseInt(process.env.DB_PORT ?? '5433', 10),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'password',
      database: process.env.DB_NAME ?? 'ubicacion_funciones_db',
      autoLoadEntities: true,
      synchronize: false, // Don't synchronize schema, managed by ubicacion-funciones init.sql
    }),
    AdminModule,
  ],
  providers: [SchemaInitService],
})
export class AppModule {}
