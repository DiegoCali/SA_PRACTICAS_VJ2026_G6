import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class SchemaInitService implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.dataSource.query(`
      ALTER TABLE boleto
      ADD COLUMN IF NOT EXISTS usado BOOLEAN NOT NULL DEFAULT FALSE;

      ALTER TABLE boleto
      ADD COLUMN IF NOT EXISTS fecha_uso TIMESTAMP NULL;

      ALTER TABLE boleto
      ADD COLUMN IF NOT EXISTS public_id VARCHAR(36);

      CREATE INDEX IF NOT EXISTS idx_boleto_usado ON boleto(usado);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_boleto_public_id ON boleto(public_id);
    `);
  }
}
