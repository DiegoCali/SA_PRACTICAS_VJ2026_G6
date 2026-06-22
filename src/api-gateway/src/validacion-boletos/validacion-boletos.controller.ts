import { Body, Controller, Get, HttpStatus, Logger, Post, Query, Res } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { ValidacionBoletosService } from './validacion-boletos.service';

@Roles('admin')
@Controller('admin/boletos')
export class ValidacionBoletosController {
  private readonly logger = new Logger(ValidacionBoletosController.name);

  constructor(private readonly service: ValidacionBoletosService) {}

  @Get('buscar')
  async buscar(
    @Query('boletoId') boletoId: string,
    @Query('fechaInicio') fechaInicio: string,
    @Query('fechaFin') fechaFin: string,
    @Query('peliculaId') peliculaId: string,
    @Res() res: any,
  ) {
    try {
      const result = await this.service.buscarBoletos({
        boletoId: boletoId || undefined,
        fechaInicio: fechaInicio || undefined,
        fechaFin: fechaFin || undefined,
        peliculaId: peliculaId ? Number(peliculaId) : undefined,
      });
      return res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      this.logger.error(`Error en GET /admin/boletos/buscar: ${error.message}`, error.stack);
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        mensaje: error.message || error.details || 'Error al buscar boletos',
        boletos: [],
      });
    }
  }

  @Post('validar')
  async validar(@Body() body: { codigoQR: string }, @Res() res: any) {
    try {
      const result = await this.service.validarBoleto(body.codigoQR);
      const httpStatus =
        result.codigo === 'OK'
          ? HttpStatus.OK
          : result.codigo === 'NO_ENCONTRADO'
            ? HttpStatus.NOT_FOUND
            : HttpStatus.CONFLICT;
      return res.status(httpStatus).json(result);
    } catch (error: any) {
      this.logger.error(`Error en POST /admin/boletos/validar: ${error.message}`, error.stack);
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        codigo: 'ERROR',
        mensaje: error.message || error.details || 'Error al validar boleto',
      });
    }
  }

  @Post('forzar-validacion')
  async forzarValidacion(@Body() body: { boletoId: string }, @Res() res: any) {
    try {
      const result = await this.service.validarBoletoPorId(body.boletoId);
      const httpStatus =
        result.codigo === 'OK'
          ? HttpStatus.OK
          : result.codigo === 'NO_ENCONTRADO'
            ? HttpStatus.NOT_FOUND
            : HttpStatus.CONFLICT;
      return res.status(httpStatus).json(result);
    } catch (error: any) {
      this.logger.error(`Error en POST /admin/boletos/forzar-validacion: ${error.message}`, error.stack);
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        codigo: 'ERROR',
        mensaje: error.message || error.details || 'Error al forzar validación de boleto',
      });
    }
  }
}
