import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Spot } from './spot.entity';

export interface SpotDistanceRow {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string;
  distance: number;
}

@Injectable()
export class SpotsRepository {
  constructor(
    @InjectRepository(Spot) private readonly repository: Repository<Spot>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(): Promise<Spot[]> {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  // geography同士のST_DWithinはGiSTインデックスを利用し、距離はメートル単位で返る
  // ST_MakePoint は経度が第1引数
  findWithinRadius(lat: number, lng: number, radiusMeters: number): Promise<SpotDistanceRow[]> {
    return this.dataSource.query<SpotDistanceRow[]>(
      `
      SELECT id, name, category, lat, lng, address,
             ST_Distance(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) AS distance
      FROM spots
      WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)
      ORDER BY distance
      `,
      [lng, lat, radiusMeters],
    );
  }
}
