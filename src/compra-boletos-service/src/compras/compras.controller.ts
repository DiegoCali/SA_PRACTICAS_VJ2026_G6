import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { ComprasService } from './compras.service';

@Controller()
export class ComprasController {
  constructor(private readonly comprasService: ComprasService) {}

  @GrpcMethod('CompraBoletosService', 'RealizarCompra')
  async realizarCompra(data: {
    nitCliente: string;
    nombreCliente: string;
    direccion: string;
    reservaId: string;
    funcionId: string;
    salaId: string;
    asientosIds: string[];
    precioUnitario: number;
  }) {
    return this.comprasService.realizarCompra(data);
  }

  @GrpcMethod('CompraBoletosService', 'CancelarCompra')
  async cancelarCompra(data: { compraId: number }) {
    return this.comprasService.cancelarCompra(data.compraId);
  }

  @GrpcMethod('CompraBoletosService', 'ConsultarCompra')
  async consultarCompra(data: { compraId: number }) {
    return this.comprasService.consultarCompra(data.compraId);
  }

  @GrpcMethod('CompraBoletosService', 'ValidarBoleto')
  async validarBoleto(data: { codigoQR: string }) {
    return this.comprasService.validarBoleto(data.codigoQR);
  }

  @GrpcMethod('CompraBoletosService', 'ValidarBoletoPorId')
  async validarBoletoPorId(data: { boletoId: string }) {
    return this.comprasService.validarBoletoPorId(data.boletoId);
  }

  @GrpcMethod('CompraBoletosService', 'BuscarBoletos')
  async buscarBoletos(data: { boletoId?: string; fechaInicio?: string; fechaFin?: string }) {
    return this.comprasService.buscarBoletos(data);
  }
}
