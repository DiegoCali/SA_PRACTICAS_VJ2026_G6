import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Pelicula } from './entities/pelicula.entity';
import { PaginatedResult, PaginationParams } from '../common/pagination.dto';
import { toSkip, toTotalPages } from '../common/pagination.util';

export interface PeliculaFilters {
  categoria?: string;
  genero?: string;
  q?: string;
}

@Injectable()
export class PeliculaService {
  constructor(
    @InjectRepository(Pelicula)
    private readonly repo: Repository<Pelicula>,
  ) {}

  async findPaginated(
    params: PaginationParams,
    filters: PeliculaFilters,
  ): Promise<PaginatedResult<Pelicula>> {
    const where: FindOptionsWhere<Pelicula> = { activa: true };
    if (filters.categoria) where.categoria = filters.categoria;
    if (filters.genero) where.genero = filters.genero;
    if (filters.q) where.titulo = ILike(`%${filters.q}%`);

    const [items, total] = await this.repo.findAndCount({
      where,
      skip: toSkip(params),
      take: params.perPage,
      order: { id: 'ASC' },
    });

    return {
      items,
      total,
      page: params.page,
      perPage: params.perPage,
      totalPages: toTotalPages(total, params.perPage),
    };
  }

  async findDistinctGeneros(): Promise<string[]> {
    const rows = await this.repo
      .createQueryBuilder('p')
      .select('DISTINCT p.genero', 'genero')
      .where("p.activa = true AND p.genero IS NOT NULL AND p.genero <> ''")
      .orderBy('p.genero', 'ASC')
      .getRawMany<{ genero: string }>();
    return rows.map((r) => r.genero);
  }

  findById(id: number): Promise<Pelicula | null> {
    return this.repo.findOne({ where: { id, activa: true } });
  }
}
