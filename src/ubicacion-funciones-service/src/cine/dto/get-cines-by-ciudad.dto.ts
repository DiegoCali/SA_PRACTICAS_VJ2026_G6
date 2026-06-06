import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class GetCinesByCiudadDto {
  @Type(() => Number)
  @IsInt()
  ciudad_id: number;
}
