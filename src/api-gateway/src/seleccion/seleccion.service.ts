import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface SeleccionAsientosGrpc {
  SeleccionarAsientos(data: {
    salaId: string;
    usuarioId: string;
    funcionId: string;
    asientosIds: string[];
  }): Observable<any>;
  ObtenerReserva(data: { reservaId: string }): Observable<any>;
  CancelarReserva(data: { reservaId: string }): Observable<any>;
  ObtenerMapa(data: { salaId: string; funcionId: string }): Observable<any>;
  MarcarAsientoEnUso(data: { funcionId: string; asientoCodigo: string }): Observable<any>;
}

@Injectable()
export class SeleccionService implements OnModuleInit {
  private grpc: SeleccionAsientosGrpc;

  constructor(@Inject('SELECCION_ASIENTOS_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.grpc = this.client.getService<SeleccionAsientosGrpc>('ReservaService');
  }

  async seleccionarAsientos(data: { salaId: string; usuarioId: string; funcionId: string; asientosIds: string[] }) {
    return firstValueFrom(this.grpc.SeleccionarAsientos(data));
  }

  async obtenerReserva(reservaId: string) {
    return firstValueFrom(this.grpc.ObtenerReserva({ reservaId }));
  }

  async cancelarReserva(reservaId: string) {
    return firstValueFrom(this.grpc.CancelarReserva({ reservaId }));
  }

  async obtenerMapa(salaId: string, funcionId: string) {
    return firstValueFrom(this.grpc.ObtenerMapa({ salaId, funcionId }));
  }

  async marcarAsientoEnUso(funcionId: string, asientoCodigo: string) {
    return firstValueFrom(this.grpc.MarcarAsientoEnUso({ funcionId, asientoCodigo }));
  }
}
