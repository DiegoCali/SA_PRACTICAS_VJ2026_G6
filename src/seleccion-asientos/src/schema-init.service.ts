import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class SchemaInitService implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.dataSource.query(`
      ALTER TABLE reservas
      ADD COLUMN IF NOT EXISTS asientos_en_uso JSONB NOT NULL DEFAULT '[]'::jsonb;
    `);
  }
}
