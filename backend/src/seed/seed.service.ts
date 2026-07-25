import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';

interface SeedRow {
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string;
}

const SEED_FILE = join(process.cwd(), 'seed', 'landit_coding_test_seed.csv');
const CSV_COLUMN_COUNT = 5;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly dataSource: DataSource) {}

  // TypeORMのmigrationsRunはモジュール初期化時に完了するため、この時点でスキーマは適用済み
  async onApplicationBootstrap(): Promise<void> {
    const rows = await this.loadCsv();
    const insertedCount = await this.insert(rows);
    if (insertedCount === 0) {
      this.logger.log(`シード完了: ${rows.length}件中0件挿入(全て既存)`);
    } else {
      this.logger.log(`シード完了: ${rows.length}件中${insertedCount}件挿入`);
    }
  }

  private async loadCsv(): Promise<SeedRow[]> {
    const content = await readFile(SEED_FILE, 'utf8');
    const lines = content.split(/\r?\n/).filter((line) => line.trim() !== '');
    // ヘッダ: name,category,lat,long,address (CSVの long はDBでは lng として扱う)
    return lines.slice(1).map((line, index) => {
      const fields = line.split(',');
      if (fields.length !== CSV_COLUMN_COUNT) {
        throw new Error(`Seed CSV line ${index + 2} has ${fields.length} columns`);
      }
      const [name, category, lat, lng, address] = fields.map((field) => field.trim());
      const row: SeedRow = {
        name,
        category,
        lat: Number(lat),
        lng: Number(lng),
        address,
      };
      if (Number.isNaN(row.lat) || Number.isNaN(row.lng)) {
        throw new Error(`Seed CSV line ${index + 2} has invalid coordinates`);
      }
      return row;
    });
  }

  // ON CONFLICT (name) DO NOTHING により docker-compose up を何度実行しても重複しない
  private async insert(rows: SeedRow[]): Promise<number> {
    if (rows.length === 0) {
      return 0;
    }
    const values: string[] = [];
    const parameters: (string | number)[] = [];
    rows.forEach((row, index) => {
      const base = index * CSV_COLUMN_COUNT;
      values.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, ` +
          // ST_MakePoint は経度が第1引数
          `ST_SetSRID(ST_MakePoint($${base + 4}::float8, $${base + 3}::float8), 4326)::geography)`,
      );
      parameters.push(row.name, row.category, row.lat, row.lng, row.address);
    });

    const inserted = await this.dataSource.query<{ id: string }[]>(
      `INSERT INTO spots (name, category, lat, lng, address, location)
       VALUES ${values.join(', ')}
       ON CONFLICT (name) DO NOTHING
       RETURNING id`,
      parameters,
    );
    return inserted.length;
  }
}
