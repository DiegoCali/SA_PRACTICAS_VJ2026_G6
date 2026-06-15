import { Body, Controller, Get, HttpStatus, Post, Res } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { PeliculasService } from './peliculas.service';

@Roles('admin')
@Controller('admin/peliculas')
export class AdminPeliculasController {
  constructor(private readonly peliculasService: PeliculasService) {}

  @Get()
  async getPeliculas(@Res() res: any) {
    try {
      const result = await this.peliculasService.getPeliculasAdmin();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json({ message: err.message ?? 'Error al obtener películas' });
    }
  }

  @Post('import')
  async importPeliculas(@Body() body: { peliculas?: unknown[] }, @Res() res: any) {
    try {
      const result = await this.peliculasService.createPeliculasBulk(body.peliculas ?? []);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json({ message: err.message ?? 'Error al importar películas' });
    }
  }
}
