import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface PeliculasCategoriaGrpc {
  getPeliculas(data: Record<string, never>): Observable<{ peliculas: unknown[] }>;
  getPeliculasByCategoria(data: { categoria: string }): Observable<{ peliculas: unknown[] }>;
  getPeliculaById(data: { id: number }): Observable<unknown>;
  getPeliculasAdmin(data: Record<string, never>): Observable<{ peliculas: unknown[] }>;
  createPeliculasBulk(data: { peliculas: unknown[] }): Observable<{ created_count: number; peliculas: unknown[] }>;
}

@Injectable()
export class PeliculasService implements OnModuleInit {
  private grpc: PeliculasCategoriaGrpc;

  constructor(
    @Inject('PELICULAS_CATEGORIA_SERVICE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.grpc = this.client.getService<PeliculasCategoriaGrpc>(
      'PeliculasCategoriaService',
    );
  }

  getPeliculas() {
    return firstValueFrom(this.grpc.getPeliculas({}));
  }

  getPeliculasByCategoria(categoria: string) {
    return firstValueFrom(this.grpc.getPeliculasByCategoria({ categoria }));
  }

  getPeliculaById(id: number) {
    return firstValueFrom(this.grpc.getPeliculaById({ id }));
  }

  getPeliculasAdmin() {
    return firstValueFrom(this.grpc.getPeliculasAdmin({}));
  }

  createPeliculasBulk(peliculas: unknown[]) {
    return firstValueFrom(this.grpc.createPeliculasBulk({ peliculas }));
  }
}
