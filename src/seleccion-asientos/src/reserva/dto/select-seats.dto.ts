import { IsArray, IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class SelectSeatsDto {
  @IsString()
  @IsNotEmpty()
  salaId: string;

  @IsString()
  @IsNotEmpty()
  usuarioId: string;

  @IsString()
  @IsNotEmpty()
  funcionId: string;

  @IsArray()
  @IsString({ each: true })
  asientosIds: string[];
}
