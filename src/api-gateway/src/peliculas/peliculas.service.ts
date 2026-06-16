import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

export interface PeliculasQueryParams {
  page?: number;
  per_page?: number;
  categoria?: string;
  genero?: string;
  q?: string;
}

interface PeliculasCategoriaGrpc {
  getPeliculas(data: PeliculasQueryParams): Observable<{
    peliculas: unknown[];
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  }>;
  getPeliculaById(data: { id: number }): Observable<unknown>;
  getPeliculasAdmin(data: Record<string, never>): Observable<{ peliculas: unknown[] }>;
  getGeneros(data: Record<string, never>): Observable<{ generos: string[] }>;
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

  getPeliculas(params: PeliculasQueryParams = {}) {
    return firstValueFrom(this.grpc.getPeliculas(params));
  }

  getPeliculaById(id: number) {
    return firstValueFrom(this.grpc.getPeliculaById({ id }));
  }

  getGeneros() {
    return firstValueFrom(this.grpc.getGeneros({}));
  }

  getPeliculasAdmin() {
    return firstValueFrom(this.grpc.getPeliculasAdmin({}));
  }

  createPeliculasBulk(peliculas: unknown[]) {
    return firstValueFrom(this.grpc.createPeliculasBulk({ peliculas }));
  }
}
