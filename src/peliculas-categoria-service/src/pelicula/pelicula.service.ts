import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, In, QueryFailedError, Repository } from 'typeorm';
import { Pelicula } from './entities/pelicula.entity';
import { PaginatedResult, PaginationParams } from '../common/pagination.dto';
import { toSkip, toTotalPages } from '../common/pagination.util';

export interface PeliculaFilters {
  categoria?: string;
  genero?: string;
  q?: string;
}

interface BulkPeliculaInput {
  titulo?: string;
  sinopsis?: string;
  categoria?: string;
  genero?: string;
  duracion?: number;
  poster_url?: string;
  fecha_estreno?: string;
  activa?: boolean;
}

const CATEGORIAS_VALIDAS = ['ESTRENO', 'PREVENTA', 'REESTRENO'];

function parseDbError(err: unknown, rowCount: number): string {
  if (!(err instanceof QueryFailedError)) {
    return String((err as any)?.message ?? 'Error desconocido');
  }
  const detail = (err as any).detail as string | undefined;
  if (detail) {
    const match = detail.match(/DETAIL:\s*(.+)/i);
    return match ? match[1].trim() : detail.trim();
  }
  if (err.message.includes('categoria_check')) {
    const validas = CATEGORIAS_VALIDAS.join(', ');
    return `Categoria no valida. Solo se permiten: ${validas}. Revisa las filas ${1} a ${rowCount} del archivo.`;
  }
  if (err.message.includes('duplicate key')) {
    return 'Hay titulos duplicados en el archivo o que ya existen en la base de datos.';
  }
  return err.message;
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

  findAll(): Promise<Pelicula[]> {
    return this.repo.find({ where: { activa: true } });
  }

  findAllAdmin(): Promise<Pelicula[]> {
    return this.repo.find({ order: { id: 'DESC' } });
  }

  findByCategoria(categoria: string): Promise<Pelicula[]> {
    return this.repo.find({
      where: { categoria: categoria.toUpperCase(), activa: true },
    });
  }

  findById(id: number): Promise<Pelicula | null> {
    return this.repo.findOne({ where: { id, activa: true } });
  }

  async createBulk(data: BulkPeliculaInput[]): Promise<Pelicula[]> {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Debes enviar al menos una pelicula para importar.');
    }

    const errores: string[] = [];
    const peliculas: Partial<Pelicula>[] = [];
    const titulos = new Set<string>();

    data.forEach((item, index) => {
      try {
        const titulo = String(item.titulo ?? '').trim();
        if (titulo && titulos.has(titulo.toLowerCase())) {
          errores.push(`Fila ${index + 2}: titulo "${titulo}" duplicado dentro del archivo.`);
          return;
        }
        if (titulo) titulos.add(titulo.toLowerCase());
        peliculas.push(this.normalizePelicula(item, index));
      } catch (err: any) {
        errores.push(err.message);
      }
    });

    if (errores.length > 0) {
      throw new Error(errores.join(' | '));
    }

    const titulosArr = peliculas.map((p) => p.titulo) as string[];
    const existentes = await this.repo.find({ where: { titulo: In(titulosArr) } });
    if (existentes.length > 0) {
      const nombres = existentes.map((e) => e.titulo).join(', ');
      throw new Error(`Ya existen ${existentes.length} pelicula(s) en la BD: ${nombres}. Eliminalas del CSV para evitar duplicados.`);
    }

    try {
      return await this.repo.save(peliculas);
    } catch (err) {
      throw new Error(parseDbError(err, peliculas.length));
    }
  }

  private normalizePelicula(
    data: BulkPeliculaInput,
    index: number,
  ): Partial<Pelicula> {
    const titulo = String(data.titulo ?? '').trim();
    const categoria = String(data.categoria ?? '').trim().toUpperCase();
    const fechaEstreno = String(data.fecha_estreno ?? '').trim();

    if (!titulo) {
      throw new Error(`Fila ${index + 2}: titulo vacio.`);
    }

    if (!categoria) {
      throw new Error(`Fila ${index + 2}: categoria vacia.`);
    }

    if (!CATEGORIAS_VALIDAS.includes(categoria)) {
      throw new Error(
        `Fila ${index + 2}: categoria "${categoria}" no valida (usar: ${CATEGORIAS_VALIDAS.join(', ')}).`,
      );
    }

    if (fechaEstreno && !/^\d{4}-\d{2}-\d{2}$/.test(fechaEstreno)) {
      throw new Error(
        `Fila ${index + 2}: fecha_estreno invalida "${fechaEstreno}" (formato: YYYY-MM-DD).`,
      );
    }

    const duracion = Number(data.duracion ?? 0);
    if (!Number.isFinite(duracion) || duracion < 0) {
      throw new Error(`Fila ${index + 2}: duracion invalida "${data.duracion}".`);
    }

    return {
      titulo,
      sinopsis: String(data.sinopsis ?? '').trim(),
      categoria,
      genero: String(data.genero ?? '').trim(),
      duracion,
      posterUrl: String(data.poster_url ?? '').trim(),
      fechaEstreno: fechaEstreno || null,
      activa: data.activa ?? true,
    };
  }
}
