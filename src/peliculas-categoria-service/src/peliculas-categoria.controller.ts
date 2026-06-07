import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { PeliculaService } from './pelicula/pelicula.service';
import { RabbitPublisher } from './rabbit/rabbit-publisher.service';

@Controller()
export class PeliculasCategoriaController {
  constructor(
    private readonly peliculaService: PeliculaService,
    private readonly rabbitPublisher: RabbitPublisher,
  ) {}

  @GrpcMethod('PeliculasCategoriaService', 'GetPeliculas')
  async getPeliculas(_data: Record<string, never>) {
    const peliculas = await this.peliculaService.findAll();
    const result = {
      peliculas: peliculas.map((p) => this.toProto(p)),
    };
    await this.rabbitPublisher.publishCarteleraConsultada({
      tipo: 'TODAS',
      timestamp: new Date().toISOString(),
      total: peliculas.length,
    });
    return result;
  }

  @GrpcMethod('PeliculasCategoriaService', 'GetPeliculasByCategoria')
  async getPeliculasByCategoria(data: { categoria: string }) {
    const peliculas = await this.peliculaService.findByCategoria(data.categoria);
    const result = {
      peliculas: peliculas.map((p) => this.toProto(p)),
    };
    await this.rabbitPublisher.publishCarteleraConsultada({
      tipo: data.categoria.toUpperCase(),
      timestamp: new Date().toISOString(),
      total: peliculas.length,
    });
    return result;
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
