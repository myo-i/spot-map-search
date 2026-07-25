import type { MigrationInterface, QueryRunner } from 'typeorm';

// 空間系DDL(geography型・GiST)はエンティティデコレータで表現できないため生SQLで管理する
export class InitSchema1737000000000 implements MigrationInterface {
  name = 'InitSchema1737000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);
    await queryRunner.query(`
      CREATE TABLE spots (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name text NOT NULL UNIQUE,
        category text NOT NULL,
        lat double precision NOT NULL,
        lng double precision NOT NULL,
        address text NOT NULL,
        location geography(Point, 4326) NOT NULL
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_spots_location ON spots USING GIST (location)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS spots`);
  }
}
