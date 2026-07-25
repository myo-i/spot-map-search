import { Injectable } from '@nestjs/common';
import { SpotsRepository } from './spots.repository';
import { SpotsListResponse, SpotsSearchResponse } from './spot.types';

@Injectable()
export class SpotsService {
  constructor(private readonly spotsRepository: SpotsRepository) {}

  async findAll(): Promise<SpotsListResponse> {
    const spots = await this.spotsRepository.findAll();
    return {
      spots: spots.map((spot) => ({
        id: Number(spot.id),
        name: spot.name,
        category: spot.category,
        lat: spot.lat,
        lng: spot.lng,
        address: spot.address,
      })),
    };
  }

  async searchByRadius(lat: number, lng: number, radius: number): Promise<SpotsSearchResponse> {
    const rows = await this.spotsRepository.findWithinRadius(lat, lng, radius);
    const spots = rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      category: row.category,
      lat: row.lat,
      lng: row.lng,
      address: row.address,
      distance: Math.round(Number(row.distance)),
    }));
    return { spots, total: spots.length };
  }
}
