import { Injectable } from '@nestjs/common';

@Injectable()
export class PagosService {
  async procesarPago(monto: number, tipoTarjeta: string): Promise<{ aprobado: boolean; mensaje: string }> {
    return { aprobado: true, mensaje: 'Pago aprobado' };
  }
}
