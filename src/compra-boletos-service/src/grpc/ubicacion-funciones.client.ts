import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface UbicacionGrpc {
  GetFuncionDetalle(data: { funcion_id: number }): Observable<any>;
}

@Injectable()
export class UbicacionFuncionesClient implements OnModuleInit {
  private stub: UbicacionGrpc;

  constructor(@Inject('UBICACION_FUNCIONES_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.stub = this.client.getService<UbicacionGrpc>('UbicacionFuncionesService');
  }

  async getFuncionDetalle(funcionId: number) {
    return firstValueFrom(this.stub.GetFuncionDetalle({ funcion_id: funcionId }));
  }
}
