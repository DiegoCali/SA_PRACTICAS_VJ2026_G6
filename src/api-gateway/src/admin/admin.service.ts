import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

interface AdminServiceClient {
  getAllCines(data: any): any;
  createCine(data: any): any;
  updateCine(data: any): any;
  deleteCine(data: { id: number }): any;
  
  getAllSalas(data: any): any;
  createSala(data: any): any;
  updateSala(data: any): any;
  deleteSala(data: { id: number }): any;
  
  getAllFunciones(data: any): any;
  createFuncion(data: any): any;
  updateFuncion(data: any): any;
  deleteFuncion(data: { id: number }): any;
}

@Injectable()
export class AdminService implements OnModuleInit {
  private adminService: AdminServiceClient;

  constructor(@Inject('ADMIN_PACKAGE') private client: ClientGrpc) {}

  onModuleInit() {
    this.adminService = this.client.getService<AdminServiceClient>('AdminService');
  }

  // --- Cines ---
  async getAllCines() {
    return firstValueFrom(this.adminService.getAllCines({}));
  }

  async createCine(data: any) {
    return firstValueFrom(this.adminService.createCine(data));
  }

  async updateCine(id: number, data: any) {
    return firstValueFrom(this.adminService.updateCine({ id, ...data }));
  }

  async deleteCine(id: number) {
    return firstValueFrom(this.adminService.deleteCine({ id }));
  }

  // --- Salas ---
  async getAllSalas() {
    return firstValueFrom(this.adminService.getAllSalas({}));
  }

  async createSala(data: any) {
    return firstValueFrom(this.adminService.createSala(data));
  }

  async updateSala(id: number, data: any) {
    return firstValueFrom(this.adminService.updateSala({ id, ...data }));
  }

  async deleteSala(id: number) {
    return firstValueFrom(this.adminService.deleteSala({ id }));
  }

  // --- Funciones ---
  async getAllFunciones() {
    return firstValueFrom(this.adminService.getAllFunciones({}));
  }

  async createFuncion(data: any) {
    return firstValueFrom(this.adminService.createFuncion(data));
  }

  async updateFuncion(id: number, data: any) {
    return firstValueFrom(this.adminService.updateFuncion({ id, ...data }));
  }

  async deleteFuncion(id: number) {
    return firstValueFrom(this.adminService.deleteFuncion({ id }));
  }
}
