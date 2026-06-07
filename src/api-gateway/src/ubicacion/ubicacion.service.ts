import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface UbicacionFuncionesGrpc {
  getCiudades(data: Record<string, never>): Observable<{ ciudades: unknown[] }>;
  getCinesByCiudad(data: { ciudad_id: number }): Observable<{ cines: unknown[] }>;
  getFuncionesByCine(data: {
    cine_id: number;
    fecha?: string;
    tipo?: string;
  }): Observable<{ funciones: unknown[] }>;
  getFuncionDetalle(data: { funcion_id: number }): Observable<unknown>;
}

@Injectable()
export class UbicacionService implements OnModuleInit {
  private grpc: UbicacionFuncionesGrpc;

  constructor(
    @Inject('UBICACION_FUNCIONES_SERVICE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.grpc = this.client.getService<UbicacionFuncionesGrpc>(
      'UbicacionFuncionesService',
    );
  }

  getCiudades() {
    return firstValueFrom(this.grpc.getCiudades({}));
  }

  getCinesByCiudad(ciudadId: number) {
    return firstValueFrom(this.grpc.getCinesByCiudad({ ciudad_id: ciudadId }));
  }

  getFuncionesByCine(cineId: number, fecha?: string, tipo?: string) {
    return firstValueFrom(
      this.grpc.getFuncionesByCine({ cine_id: cineId, fecha, tipo }),
    );
  }

  getFuncionDetalle(funcionId: number) {
    return firstValueFrom(this.grpc.getFuncionDetalle({ funcion_id: funcionId }));
  }
}
