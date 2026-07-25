import { Controller, Get, Query } from '@nestjs/common';
import { ReverseGeocodeDto } from './dto/reverse-geocode.dto';
import { GeocodingService, ReverseGeocodeResponse } from './geocoding.service';

@Controller('geocode')
export class GeocodingController {
  constructor(private readonly geocodingService: GeocodingService) {}

  @Get('reverse')
  reverse(@Query() query: ReverseGeocodeDto): Promise<ReverseGeocodeResponse> {
    return this.geocodingService.reverseGeocode(query.lat, query.lng);
  }
}
