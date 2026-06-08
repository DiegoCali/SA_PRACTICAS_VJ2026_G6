import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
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
  }): Observable<any>;
  ConsultarCompra(data: { compraId: number }): Observable<any>;
  CancelarCompra(data: { compraId: number }): Observable<any>;
}

@Injectable()
export class ComprasService implements OnModuleInit {
  private grpc: CompraBoletosGrpc;

  constructor(@Inject('COMPRA_BOLETOS_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.grpc = this.client.getService<CompraBoletosGrpc>('CompraBoletosService');
  }

  async realizarCompra(data: {
    nitCliente: string;
    nombreCliente: string;
    direccion: string;
    reservaId: string;
    funcionId: string;
    salaId: string;
    asientosIds: string[];
  }) {
    return firstValueFrom(this.grpc.RealizarCompra(data));
  }

  async consultarCompra(compraId: number) {
    return firstValueFrom(this.grpc.ConsultarCompra({ compraId }));
  }

  async cancelarCompra(compraId: number) {
    return firstValueFrom(this.grpc.CancelarCompra({ compraId }));
  }
}
