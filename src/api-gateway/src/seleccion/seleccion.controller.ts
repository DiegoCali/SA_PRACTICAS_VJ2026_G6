import { Controller, Post, Get, Delete, Body, Param, Query, HttpStatus, Res } from '@nestjs/common';
import { SeleccionService } from './seleccion.service';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('seleccion')
export class SeleccionController {
  constructor(private readonly seleccionService: SeleccionService) {}

  @Roles('user')
  @Post('seleccionar')
  async seleccionar(
    @Body() body: { salaId: string; usuarioId: string; funcionId: string; asientosIds: string[] },
    @Res() res: any,
  ) {
    try {
      const data = await this.seleccionService.seleccionarAsientos(body);
      return res.status(HttpStatus.CREATED).json(data);
    } catch (error) {
      return res.status(HttpStatus.CONFLICT).json({
        message: 'Error al seleccionar asientos',
        error: error.message || error.details,
      });
    }
  }

  @Roles('user')
  @Get('reservas/:id')
  async obtenerReserva(@Param('id') id: string, @Res() res: any) {
    try {
      const data = await this.seleccionService.obtenerReserva(id);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.NOT_FOUND).json({
        message: 'Reserva no encontrada',
        error: error.message || error.details,
      });
    }
  }

  @Roles('user')
  @Delete('reservas/:id')
  async cancelarReserva(@Param('id') id: string, @Res() res: any) {
    try {
      const data = await this.seleccionService.cancelarReserva(id);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al cancelar reserva',
        error: error.message || error.details,
      });
    }
  }

  @Public()
  @Get('mapa')
  async obtenerMapa(
    @Query('salaId') salaId: string,
    @Query('funcionId') funcionId: string,
    @Res() res: any,
  ) {
    try {
      const data = await this.seleccionService.obtenerMapa(salaId, funcionId);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al obtener mapa',
        error: error.message || error.details,
      });
    }
  }
}
