import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cine } from './entities/cine.entity';
import { Sala } from './entities/sala.entity';
import { Funcion } from './entities/funcion.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Cine)
    private readonly cineRepository: Repository<Cine>,
    @InjectRepository(Sala)
    private readonly salaRepository: Repository<Sala>,
    @InjectRepository(Funcion)
    private readonly funcionRepository: Repository<Funcion>,
  ) {}

  // --- Cines ---
  async getAllCines(): Promise<{ cines: Cine[] }> {
    const cines = await this.cineRepository.find();
    return { cines };
  }

  async createCine(data: any): Promise<Cine> {
    const newCine = this.cineRepository.create(data as Partial<Cine>);
    return this.cineRepository.save(newCine) as Promise<Cine>;
  }

  async updateCine(data: any): Promise<Cine | null> {
    const { id, ...updateData } = data;
    const result = await this.cineRepository.update(id, updateData);
    if (!result.affected) {
      throw new Error('Cine no encontrado.');
    }
    return this.cineRepository.findOneBy({ id });
  }

  async deleteCine(id: number): Promise<{ success: boolean; message: string }> {
    const salas = await this.salaRepository.find({
      where: { cine_id: id },
      select: { id: true },
    });
    const salaIds = salas.map((s) => s.id);

    if (salaIds.length > 0) {
      await this.funcionRepository.delete({ sala_id: In(salaIds) });
      await this.salaRepository.delete({ cine_id: id });
    }

    const result = await this.cineRepository.delete(id);
    if (!result.affected) {
      return { success: false, message: 'Cine no encontrado.' };
    }

    return { success: true, message: 'Cine eliminado correctamente junto con sus salas y funciones.' };
  }

  // --- Salas ---
  async getAllSalas(): Promise<{ salas: Sala[] }> {
    const salas = await this.salaRepository.find();
    return { salas };
  }

  async createSala(data: any): Promise<Sala> {
    const newSala = this.salaRepository.create(data as Partial<Sala>);
    return this.salaRepository.save(newSala) as Promise<Sala>;
  }

  async updateSala(data: any): Promise<Sala | null> {
    const { id, ...updateData } = data;
    const result = await this.salaRepository.update(id, updateData);
    if (!result.affected) {
      throw new Error('Sala no encontrada.');
    }
    return this.salaRepository.findOneBy({ id });
  }

  async deleteSala(id: number): Promise<{ success: boolean; message: string }> {
    await this.funcionRepository.delete({ sala_id: id });

    const result = await this.salaRepository.delete(id);
    if (!result.affected) {
      return { success: false, message: 'Sala no encontrada.' };
    }

    return { success: true, message: 'Sala eliminada correctamente junto con sus funciones programadas.' };
  }

  // --- Funciones ---
  async getAllFunciones(): Promise<{ funciones: Funcion[] }> {
    const funciones = await this.funcionRepository.find();
    return { funciones };
  }

  async createFuncion(data: any): Promise<Funcion> {
    const newFuncion = this.funcionRepository.create({
      ...data,
      horario: new Date(data.horario),
      precio: data.precio || 55,
      formato: data.formato || '2D',
      idioma: data.idioma || 'ESP',
    } as Partial<Funcion>);
    return this.funcionRepository.save(newFuncion) as Promise<Funcion>;
  }

  async updateFuncion(data: any): Promise<Funcion | null> {
    const { id, ...updateData } = data;
    const result = await this.funcionRepository.update(id, {
      ...updateData,
      horario: new Date(updateData.horario),
      precio: updateData.precio || 55,
      formato: updateData.formato || '2D',
      idioma: updateData.idioma || 'ESP',
    });
    if (!result.affected) {
      throw new Error('Función no encontrada.');
    }
    return this.funcionRepository.findOneBy({ id });
  }

  async deleteFuncion(id: number): Promise<{ success: boolean; message: string }> {
    const result = await this.funcionRepository.delete(id);
    if (!result.affected) {
      return { success: false, message: 'Función no encontrada.' };
    }

    return { success: true, message: 'Función eliminada correctamente.' };
  }
}
