import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PeliculasService } from './peliculas.service';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller('peliculas')
export class PeliculasController {
  constructor(private readonly peliculasService: PeliculasService) {}

  @Get()
  getPeliculas() {
    return this.peliculasService.getPeliculas();
  }

  @Get('categorias/:categoria')
  getPeliculasByCategoria(@Param('categoria') categoria: string) {
    return this.peliculasService.getPeliculasByCategoria(categoria);
  }

  @Get(':id')
  getPeliculaById(@Param('id', ParseIntPipe) id: number) {
    return this.peliculasService.getPeliculaById(id);
  }
}
