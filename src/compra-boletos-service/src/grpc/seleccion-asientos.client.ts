import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface ReservaGrpc {
  ObtenerReserva(data: { reservaId: string }): Observable<any>;
  CancelarReserva(data: { reservaId: string }): Observable<any>;
}

@Injectable()
export class SeleccionAsientosClient implements OnModuleInit {
  private stub: ReservaGrpc;

  constructor(@Inject('SELECCION_ASIENTOS_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.stub = this.client.getService<ReservaGrpc>('ReservaService');
  }

  async obtenerReserva(reservaId: string) {
    return firstValueFrom(this.stub.ObtenerReserva({ reservaId }));
  }

  async cancelarReserva(reservaId: string) {
    return firstValueFrom(this.stub.CancelarReserva({ reservaId }));
  }
}
