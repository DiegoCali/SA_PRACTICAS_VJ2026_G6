import { Inject, Injectable, OnModuleInit, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface CompraBoletosGrpc {
  RealizarCompra(data: {
    nitCliente: string;
    nombreCliente: string;
    direccion: string;
    reservaId: string;
    funcionId: string;
    salaId: string;
    asientosIds: string[];
    precioUnitario: number;
  }): Observable<any>;
  ConsultarCompra(data: { compraId: number }): Observable<any>;
  CancelarCompra(data: { compraId: number }): Observable<any>;
  ValidarBoleto(data: { codigoQR: string }): Observable<any>;
  ValidarBoletoPorId(data: { boletoId: string }): Observable<any>;
  BuscarBoletos(data: { boletoId?: string; fechaInicio?: string; fechaFin?: string; nitCliente?: string }): Observable<any>;
}

@Injectable()
export class ComprasService implements OnModuleInit {
  private readonly logger = new Logger(ComprasService.name);
  private grpc: CompraBoletosGrpc;

  constructor(@Inject('COMPRA_BOLETOS_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.logger.log('Inicializando servicio de compras');
    this.grpc = this.client.getService<CompraBoletosGrpc>('CompraBoletosService');
    this.logger.log('Servicio gRPC CompraBoletosService obtenido');
  }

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
    this.logger.log(`realizarCompra: enviando a gRPC: ${JSON.stringify({ ...data, nitCliente: '[NIT]' })}`);
    try {
      const result = await firstValueFrom(this.grpc.RealizarCompra(data));
      this.logger.log(`realizarCompra: respuesta de gRPC: ${JSON.stringify(result)}`);
      return result;
    } catch (error: any) {
      this.logger.error(`realizarCompra: error de gRPC: ${error.message}`, error.stack);
      this.logger.error(`realizarCompra: error details: ${JSON.stringify({ message: error.message, details: error.details, code: error.code })}`);
      throw error;
    }
  }

  async consultarCompra(compraId: number) {
    return firstValueFrom(this.grpc.ConsultarCompra({ compraId }));
  }

  async cancelarCompra(compraId: number) {
    return firstValueFrom(this.grpc.CancelarCompra({ compraId }));
  }

  async validarBoleto(codigoQR: string) {
    return firstValueFrom(this.grpc.ValidarBoleto({ codigoQR }));
  }

  async validarBoletoPorId(boletoId: string) {
    return firstValueFrom(this.grpc.ValidarBoletoPorId({ boletoId }));
  }

  async buscarBoletos(data: { boletoId?: string; fechaInicio?: string; fechaFin?: string; nitCliente?: string }) {
    return firstValueFrom(this.grpc.BuscarBoletos(data));
  }

  async buscarBoletosPorCliente(usuarioId: number) {
    return firstValueFrom(this.grpc.BuscarBoletos({ nitCliente: String(usuarioId) }));
  }
}
