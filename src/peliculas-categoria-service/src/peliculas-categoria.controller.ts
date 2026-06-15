import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { PeliculaService } from './pelicula/pelicula.service';
import { RabbitPublisher } from './rabbit/rabbit-publisher.service';
import { parsePaginationParams } from './common/pagination.util';

@Controller()
export class PeliculasCategoriaController {
  constructor(
    private readonly peliculaService: PeliculaService,
    private readonly rabbitPublisher: RabbitPublisher,
  ) {}

  @GrpcMethod('PeliculasCategoriaService', 'GetPeliculas')
  async getPeliculas(data: {
    page?: number;
    per_page?: number;
    categoria?: string;
    genero?: string;
    q?: string;
  }) {
    const params = parsePaginationParams(data.page, data.per_page);
    const filters = {
      categoria: data.categoria ? data.categoria.toUpperCase() : undefined,
      genero: data.genero || undefined,
      q: data.q || undefined,
    };

    const result = await this.peliculaService.findPaginated(params, filters);

    await this.rabbitPublisher.publishCarteleraConsultada({
      tipo: filters.categoria ?? 'TODAS',
      timestamp: new Date().toISOString(),
      total: result.total,
    });

    return {
      peliculas: result.items.map((p) => this.toProto(p)),
      total: result.total,
      page: result.page,
      per_page: result.perPage,
      total_pages: result.totalPages,
    };
  }

  @GrpcMethod('PeliculasCategoriaService', 'GetGeneros')
  async getGeneros(_data: Record<string, never>) {
    const generos = await this.peliculaService.findDistinctGeneros();
    return { generos };
  }

  @GrpcMethod('PeliculasCategoriaService', 'GetPeliculaById')
  async getPeliculaById(data: { id: number }) {
    const pelicula = await this.peliculaService.findById(data.id);
    if (!pelicula) {
      throw new Error(`Pelicula ${data.id} no encontrada`);
    }
    await this.rabbitPublisher.publishCarteleraConsultada({
      tipo: 'DETALLE',
      timestamp: new Date().toISOString(),
      total: 1,
    });
    return this.toProto(pelicula);
  }

  @GrpcMethod('PeliculasCategoriaService', 'GetPeliculasAdmin')
  async getPeliculasAdmin(_data: Record<string, never>) {
    const peliculas = await this.peliculaService.findAllAdmin();
    return {
      peliculas: peliculas.map((p) => this.toProto(p)),
    };
  }

  @GrpcMethod('PeliculasCategoriaService', 'CreatePeliculasBulk')
  async createPeliculasBulk(data: { peliculas?: any[] }) {
    const peliculas = await this.peliculaService.createBulk(data.peliculas ?? []);
    return {
      created_count: peliculas.length,
      peliculas: peliculas.map((p) => this.toProto(p)),
    };
  }

  private toProto(p: any) {
    return {
      id: p.id,
      titulo: p.titulo,
      sinopsis: p.sinopsis ?? '',
      categoria: p.categoria,
      genero: p.genero ?? '',
      duracion: p.duracion ?? 0,
      poster_url: p.posterUrl ?? '',
      fecha_estreno: p.fechaEstreno ?? '',
      activa: p.activa,
    };
  }
}
