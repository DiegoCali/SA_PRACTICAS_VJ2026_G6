import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class SchemaInitService implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.dataSource.query(`
      ALTER TABLE funcion ADD COLUMN IF NOT EXISTS precio INT NOT NULL DEFAULT 55;
      ALTER TABLE funcion ADD COLUMN IF NOT EXISTS formato VARCHAR(10) NOT NULL DEFAULT '2D';
      ALTER TABLE funcion ADD COLUMN IF NOT EXISTS idioma VARCHAR(10) NOT NULL DEFAULT 'ESP';
    `);
  }
}
