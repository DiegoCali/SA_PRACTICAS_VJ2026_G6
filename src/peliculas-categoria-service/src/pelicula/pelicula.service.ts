import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pelicula } from './entities/pelicula.entity';

@Injectable()
export class PeliculaService {
  constructor(
    @InjectRepository(Pelicula)
    private readonly repo: Repository<Pelicula>,
  ) {}

  findAll(): Promise<Pelicula[]> {
    return this.repo.find({ where: { activa: true } });
  }

  findByCategoria(categoria: string): Promise<Pelicula[]> {
    return this.repo.find({
      where: { categoria: categoria.toUpperCase(), activa: true },
    });
  }

  findById(id: number): Promise<Pelicula | null> {
    return this.repo.findOne({ where: { id, activa: true } });
  }
}
