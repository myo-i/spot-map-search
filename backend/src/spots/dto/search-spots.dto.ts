import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class SearchSpotsDto {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng!: number;

  /** 半径 (メートル)。0 < radius <= 100000 */
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100000)
  radius!: number;
}
