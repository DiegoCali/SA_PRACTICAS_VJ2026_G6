import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AdminService } from '../services/admin.service';
import { CreateCineDto } from '../dto/create-cine.dto';
import { UpdateCineDto } from '../dto/update-cine.dto';
import { CreateSalaDto } from '../dto/create-sala.dto';
import { UpdateSalaDto } from '../dto/update-sala.dto';
import { CreateFuncionDto } from '../dto/create-funcion.dto';
import { UpdateFuncionDto } from '../dto/update-funcion.dto';

@Controller()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // --- Cines ---
  @GrpcMethod('AdminService', 'GetAllCines')
  async getAllCines() {
    return this.adminService.getAllCines();
  }

  @GrpcMethod('AdminService', 'CreateCine')
  async createCine(data: CreateCineDto) {
    return this.adminService.createCine(data);
  }

  @GrpcMethod('AdminService', 'UpdateCine')
  async updateCine(data: UpdateCineDto) {
    return this.adminService.updateCine(data);
  }

  @GrpcMethod('AdminService', 'DeleteCine')
  async deleteCine(data: { id: number }) {
    return this.adminService.deleteCine(data.id);
  }

  // --- Salas ---
  @GrpcMethod('AdminService', 'GetAllSalas')
  async getAllSalas() {
    return this.adminService.getAllSalas();
  }

  @GrpcMethod('AdminService', 'CreateSala')
  async createSala(data: CreateSalaDto) {
    return this.adminService.createSala(data);
  }

  @GrpcMethod('AdminService', 'UpdateSala')
  async updateSala(data: UpdateSalaDto) {
    return this.adminService.updateSala(data);
  }

  @GrpcMethod('AdminService', 'DeleteSala')
  async deleteSala(data: { id: number }) {
    return this.adminService.deleteSala(data.id);
  }

  // --- Funciones ---
  @GrpcMethod('AdminService', 'GetAllFunciones')
  async getAllFunciones() {
    const result = await this.adminService.getAllFunciones();
    return {
      funciones: result.funciones.map(f => ({ ...f, horario: f.horario.toISOString() }))
    };
  }

  @GrpcMethod('AdminService', 'CreateFuncion')
  async createFuncion(data: CreateFuncionDto) {
    const result = await this.adminService.createFuncion(data);
    return { ...result, horario: result.horario.toISOString() };
  }

  @GrpcMethod('AdminService', 'UpdateFuncion')
  async updateFuncion(data: UpdateFuncionDto) {
    const result = await this.adminService.updateFuncion(data);
    if (!result) throw new Error('Funcion no encontrada');
    return { ...result, horario: result.horario.toISOString() };
  }

  @GrpcMethod('AdminService', 'DeleteFuncion')
  async deleteFuncion(data: { id: number }) {
    return this.adminService.deleteFuncion(data.id);
  }
}
