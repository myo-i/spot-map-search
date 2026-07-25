import { Controller, Get, Query } from '@nestjs/common';
import { SearchSpotsDto } from './dto/search-spots.dto';
import { SpotsListResponse, SpotsSearchResponse } from './spot.types';
import { SpotsService } from './spots.service';

@Controller('spots')
export class SpotsController {
  constructor(private readonly spotsService: SpotsService) {}

  @Get()
  findAll(): Promise<SpotsListResponse> {
    return this.spotsService.findAll();
  }

  @Get('search')
  search(@Query() query: SearchSpotsDto): Promise<SpotsSearchResponse> {
    return this.spotsService.searchByRadius(query.lat, query.lng, query.radius);
  }
}
