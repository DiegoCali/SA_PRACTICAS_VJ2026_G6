import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Funcion } from './entities/funcion.entity';
import { Sala } from '../sala/entities/sala.entity';

@Injectable()
export class FuncionService {
  constructor(
    @InjectRepository(Funcion)
    private readonly funcionRepo: Repository<Funcion>,
  ) {}

  async findByCine(
    cineId: number,
    fecha?: string,
    tipo?: string,
  ): Promise<{ funcion: Funcion; salaNombre: string }[]> {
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

    if (tipo) {
      qb.andWhere('f.tipo = :tipo', { tipo });
    }

    const funciones = await qb.getMany();
    return funciones.map((f) => ({ funcion: f, salaNombre: f.sala.nombre }));
  }

  async findDetalle(funcionId: number): Promise<{ funcion: Funcion; sala: Sala } | null> {
    const funcion = await this.funcionRepo.findOne({
      where: { id: funcionId },
      relations: ['sala'],
    });
    if (!funcion) return null;
    return { funcion, sala: funcion.sala };
  }
}
