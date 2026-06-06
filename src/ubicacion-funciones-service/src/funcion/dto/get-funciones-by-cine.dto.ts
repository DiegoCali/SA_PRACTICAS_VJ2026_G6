import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';

export class GetFuncionesByCineDto {
  @Type(() => Number)
  @IsInt()
  cine_id: number;

  @IsOptional()
  @IsString()
  fecha?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ESTRENO', 'PREVENTA', 'REESTRENO'])
  tipo?: string;
}
