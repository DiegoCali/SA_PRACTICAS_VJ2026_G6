import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import { Repository } from 'typeorm';
import { Funcion } from './entities/funcion.entity';
import { Sala } from '../sala/entities/sala.entity';

interface PeliculasCategoriaGrpc {
  getPeliculaById(data: { id: number }): Observable<{ titulo: string; categoria: string }>;
}

@Injectable()
export class FuncionService implements OnModuleInit {
  private peliculasGrpc: PeliculasCategoriaGrpc;

  constructor(
    @InjectRepository(Funcion)
    private readonly funcionRepo: Repository<Funcion>,
    @Inject('PELICULAS_CATEGORIA_SERVICE')
    private readonly peliculasClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.peliculasGrpc = this.peliculasClient.getService<PeliculasCategoriaGrpc>(
      'PeliculasCategoriaService',
    );
  }

  async findByCine(
    cineId: number,
    fecha?: string,
    tipo?: string,
  ): Promise<{ funcion: Funcion; salaNombre: string; tituloPelicula: string; tipoPelicula: string }[]> {
    const now = new Date();
    const qb = this.funcionRepo
      .createQueryBuilder('f')
      .innerJoinAndSelect('f.sala', 's')
      .where('s.cineId = :cineId', { cineId })
      .andWhere('f.activa = true')
      .andWhere('f.horario > :now', { now })
      .orderBy('f.horario', 'ASC');

    if (fecha) {
      const start = new Date(fecha);
      const end = new Date(fecha);
      end.setDate(end.getDate() + 1);
      qb.andWhere('f.horario >= :start AND f.horario < :end', { start, end });
    }

    const funciones = await qb.getMany();

    const uniqueIds = [...new Set(funciones.map((f) => f.peliculaId))];
    const peliculaData = await Promise.all(
      uniqueIds.map((id) =>
        firstValueFrom(this.peliculasGrpc.getPeliculaById({ id }))
          .then((p) => [id, { titulo: p.titulo, categoria: p.categoria }] as [number, { titulo: string; categoria: string }])
          .catch(() => [id, { titulo: '', categoria: '' }] as [number, { titulo: string; categoria: string }]),
      ),
    );
    const peliculaMap = new Map<number, { titulo: string; categoria: string }>(peliculaData);

    const results = funciones.map((f) => ({
      funcion: f,
      salaNombre: f.sala.nombre,
      tituloPelicula: peliculaMap.get(f.peliculaId)?.titulo ?? '',
      tipoPelicula: peliculaMap.get(f.peliculaId)?.categoria ?? '',
    }));

    if (tipo) {
      return results.filter((r) => r.tipoPelicula === tipo);
    }
    return results;
  }

  async findDetalle(
    funcionId: number,
  ): Promise<{ funcion: Funcion; sala: Sala; tituloPelicula: string; tipoPelicula: string } | null> {
    const funcion = await this.funcionRepo.findOne({
      where: { id: funcionId },
      relations: ['sala'],
    });
    if (!funcion) return null;

    const pelicula = await firstValueFrom(
      this.peliculasGrpc.getPeliculaById({ id: funcion.peliculaId }),
    ).catch(() => ({ titulo: '', categoria: '' }));

    return {
      funcion,
      sala: funcion.sala,
      tituloPelicula: pelicula.titulo,
      tipoPelicula: pelicula.categoria,
    };
  }
}
