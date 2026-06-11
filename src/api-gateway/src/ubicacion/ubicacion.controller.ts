import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { UbicacionService } from './ubicacion.service';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller()
export class UbicacionController {
  constructor(private readonly ubicacionService: UbicacionService) {}

  @Get('ciudades')
  getCiudades() {
    return this.ubicacionService.getCiudades();
  }

  @Get('ciudades/:ciudadId/cines')
  getCinesByCiudad(@Param('ciudadId', ParseIntPipe) ciudadId: number) {
    return this.ubicacionService.getCinesByCiudad(ciudadId);
  }

  @Get('cines/:cineId/funciones')
  getFuncionesByCine(
    @Param('cineId', ParseIntPipe) cineId: number,
    @Query('fecha') fecha?: string,
    @Query('tipo') tipo?: string,
  ) {
    return this.ubicacionService.getFuncionesByCine(cineId, fecha, tipo);
  }

  @Get('funciones/:funcionId')
  getFuncionDetalle(@Param('funcionId', ParseIntPipe) funcionId: number) {
    return this.ubicacionService.getFuncionDetalle(funcionId);
  }
}
