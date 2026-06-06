import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ciudad } from './entities/ciudad.entity';

@Injectable()
export class CiudadService {
  constructor(
    @InjectRepository(Ciudad)
    private readonly repo: Repository<Ciudad>,
  ) {}

  findActivas(): Promise<Ciudad[]> {
    return this.repo.find({ where: { activa: true } });
  }
}
