import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { PeliculasService } from './peliculas.service';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller('peliculas')
export class PeliculasController {
  constructor(private readonly peliculasService: PeliculasService) {}

  @Get()
  getPeliculas(
    @Query('page') page?: string,
    @Query('per_page') perPage?: string,
    @Query('categoria') categoria?: string,
    @Query('genero') genero?: string,
    @Query('q') q?: string,
  ) {
    return this.peliculasService.getPeliculas({
      page: page ? parseInt(page, 10) : undefined,
      per_page: perPage ? parseInt(perPage, 10) : undefined,
      categoria: categoria || undefined,
      genero: genero || undefined,
      q: q || undefined,
    });
  }

  @Get('generos')
  getGeneros() {
    return this.peliculasService.getGeneros();
  }

  @Get(':id')
  getPeliculaById(@Param('id', ParseIntPipe) id: number) {
    return this.peliculasService.getPeliculaById(id);
  }
}
