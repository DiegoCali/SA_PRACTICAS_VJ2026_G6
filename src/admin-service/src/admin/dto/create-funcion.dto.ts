export class CreateFuncionDto {
  sala_id: number;
  pelicula_id: number;
  horario: string;
  precio?: number;
  formato?: string;
  idioma?: string;
}
