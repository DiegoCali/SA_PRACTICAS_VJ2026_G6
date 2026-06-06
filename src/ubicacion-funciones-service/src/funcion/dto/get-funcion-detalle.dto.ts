import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class GetFuncionDetalleDto {
  @Type(() => Number)
  @IsInt()
  funcion_id: number;
}
