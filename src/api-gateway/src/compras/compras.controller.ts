import { Controller, Post, Get, Param, Body, ParseIntPipe, HttpStatus, Res, Req, Logger } from '@nestjs/common';
import { ComprasService } from './compras.service';
import { Roles } from '../common/decorators/roles.decorator';

@Roles('user')
@Controller('compras')
export class ComprasController {
  private readonly logger = new Logger(ComprasController.name);

  constructor(private readonly comprasService: ComprasService) {}

  @Post()
  async realizarCompra(
    @Body() body: { nitCliente: string; nombreCliente: string; direccion: string; reservaId: string; funcionId: string; salaId: string; asientosIds: string[]; precioUnitario: number },
    @Res() res: any,
  ) {
    this.logger.log(`POST /compras recibido: ${JSON.stringify(body)}`);
    try {
      const data = await this.comprasService.realizarCompra(body);
      this.logger.log(`Compra exitosa: ${JSON.stringify(data)}`);
      return res.status(HttpStatus.CREATED).json(data);
    } catch (error: any) {
      this.logger.error(`Error en POST /compras: ${error.message}`, error.stack);
      this.logger.error(`Error details: ${JSON.stringify({ message: error.message, details: error.details, response: error.response })}`);
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al realizar compra',
        error: error.message || error.details,
      });
    }
  }

  @Get()
  async listarMisCompras(@Req() req: any, @Res() res: any) {
    try {
      const data = await this.comprasService.buscarBoletosPorCliente(req.user.id);
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Error al obtener boletos',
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
