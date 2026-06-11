import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { ReservaService } from './reserva/reserva.service';
import { SelectSeatsDto } from './reserva/dto/select-seats.dto';

@Controller('api/v1')
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  // GET /api/v1/mapa?salaId=1&funcionId=1
  @Get('mapa')
  async getMapa(
    @Query('salaId') salaId: string,
    @Query('funcionId') funcionId: string,
  ) {
    return this.reservaService.obtenerMapa(salaId, funcionId);
  }

  // POST /api/v1/seleccionar
  // Body: { "salaId": "1", "usuarioId": "1", "funcionId": "1", "asientosIds": ["A1", "A2"] }
  @Post('seleccionar')
  async seleccionar(@Body() dto: SelectSeatsDto) {
    return this.reservaService.seleccionarYReservar(dto);
  }

  // DELETE /api/v1/reservas/:reservaId
  @Delete('reservas/:reservaId')
  async cancelar(@Param('reservaId') reservaId: string) {
    return this.reservaService.cancelarReserva(reservaId);
  }

  // GET /api/v1/reservas/:reservaId
  @Get('reservas/:reservaId')
  async obtenerReserva(@Param('reservaId') reservaId: string) {
    return this.reservaService.obtenerReserva(reservaId);
  }
}
