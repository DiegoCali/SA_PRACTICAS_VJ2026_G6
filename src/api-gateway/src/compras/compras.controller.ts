import { Controller, Post, Get, Param, Body, ParseIntPipe, HttpStatus, Res } from '@nestjs/common';
import { ComprasService } from './compras.service';

@Controller('compras')
export class ComprasController {
  constructor(private readonly comprasService: ComprasService) {}

  @Post()
  async realizarCompra(
    @Body() body: { nitCliente: string; nombreCliente: string; direccion: string; reservaId: string; funcionId: string; salaId: string; asientosIds: string[] },
    @Res() res: any,
  ) {
    try {
      const data = await this.comprasService.realizarCompra(body);
      return res.status(HttpStatus.CREATED).json(data);
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al realizar compra',
        error: error.message || error.details,
      });
    }
  }

  @Get(':id')
  async consultarCompra(@Param('id', ParseIntPipe) id: number, @Res() res: any) {
    try {
      const data = await this.comprasService.consultarCompra(id);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.NOT_FOUND).json({
        message: 'Compra no encontrada',
        error: error.message || error.details,
      });
    }
  }

  @Post(':id/cancelar')
  async cancelarCompra(@Param('id', ParseIntPipe) id: number, @Res() res: any) {
    try {
      const data = await this.comprasService.cancelarCompra(id);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al cancelar compra',
        error: error.message || error.details,
      });
    }
  }
}
