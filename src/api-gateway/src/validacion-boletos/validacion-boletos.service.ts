import { Injectable, Logger } from '@nestjs/common';
import { ComprasService } from '../compras/compras.service';
import { SeleccionService } from '../seleccion/seleccion.service';

@Injectable()
export class ValidacionBoletosService {
  private readonly logger = new Logger(ValidacionBoletosService.name);

  constructor(
    private readonly comprasService: ComprasService,
    private readonly seleccionService: SeleccionService,
  ) {}

  async validarBoleto(codigoQR: string) {
    const resultadoBoleto = await this.comprasService.validarBoleto(codigoQR);

    if (resultadoBoleto.codigo !== 'OK') {
      return resultadoBoleto;
    }

    const asientoCodigo = this.extraerCodigoAsiento(resultadoBoleto.boleto.codigoQR);

    if (asientoCodigo) {
      try {
        await this.seleccionService.marcarAsientoEnUso(
          String(resultadoBoleto.boleto.idFuncion),
          asientoCodigo,
        );
      } catch (error: any) {
        this.logger.error(
          `Boleto ${resultadoBoleto.boleto.id} validado pero falló marcar asiento en uso: ${error.message}`,
        );
      }
    } else {
      this.logger.error(`Boleto ${resultadoBoleto.boleto.id} validado pero no se pudo extraer el código de asiento de codigoQR`);
    }

    return resultadoBoleto;
  }

  private extraerCodigoAsiento(codigoQR: string): string | null {
    try {
      const decoded = Buffer.from(codigoQR, 'base64').toString('utf-8');
      const match = decoded.match(/ASIENTO:([^|]+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
