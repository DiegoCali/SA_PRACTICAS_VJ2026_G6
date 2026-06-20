import { Body, Controller, HttpStatus, Logger, Post, Res } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { ValidacionBoletosService } from './validacion-boletos.service';

@Roles('admin')
@Controller('admin/boletos')
export class ValidacionBoletosController {
  private readonly logger = new Logger(ValidacionBoletosController.name);

  constructor(private readonly service: ValidacionBoletosService) {}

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
}
