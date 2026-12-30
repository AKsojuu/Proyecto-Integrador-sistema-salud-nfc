import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private readonly dataSource: DataSource) {}

  async obtenerEstado() {
    const filas = await this.dataSource.query<{ total: number }[]>(
      `select count(*)::int as total
       from information_schema.tables
       where table_schema = 'public' and table_type = 'BASE TABLE'`,
    );
    return { estado: 'ok', tablas: filas[0].total };
  }
}