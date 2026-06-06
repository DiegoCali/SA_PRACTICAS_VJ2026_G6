import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cine } from './entities/cine.entity';
import { Funcion } from '../funcion/entities/funcion.entity';

@Injectable()
export class CineService {
  constructor(
    @InjectRepository(Cine)
    private readonly cineRepo: Repository<Cine>,
    @InjectRepository(Funcion)
    private readonly funcionRepo: Repository<Funcion>,
  ) {}

  async findByCiudad(ciudadId: number): Promise<{ cine: Cine; funcionesCount: number }[]> {
    const cines = await this.cineRepo.find({
      where: { ciudadId, activo: true },
    });

    const now = new Date();
    const results = await Promise.all(
      cines.map(async (cine) => {
        const funcionesCount = await this.funcionRepo
          .createQueryBuilder('f')
          .innerJoin('f.sala', 's')
          .where('s.cineId = :cineId', { cineId: cine.id })
          .andWhere('f.activa = true')
          .andWhere('f.horario > :now', { now })
          .getCount();
        return { cine, funcionesCount };
      }),
    );

    return results;
  }
}
