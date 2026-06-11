import { Controller, Get, Post, Body, Put, Param, Delete, Headers, Res, HttpStatus, ParseIntPipe, Inject, OnModuleInit } from '@nestjs/common';
import { AdminService } from './admin.service';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

interface AuthGrpcService {
  validateToken(data: { access_token?: string; accessToken?: string }): any;
}

@Controller('admin')
export class AdminController implements OnModuleInit {
  private authService: AuthGrpcService;

  constructor(
    private readonly adminService: AdminService,
    @Inject('AUTH_SERVICE') private client: ClientGrpc
  ) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthGrpcService>('AuthService');
  }

  private async checkAdmin(authHeader: string) {
    if (!authHeader) throw new Error('Token requerido');
    const token = authHeader.replace('Bearer ', '');
    const user = await firstValueFrom(this.authService.validateToken({ access_token: token, accessToken: token })) as any;
    if (!user || user.rol !== 'admin') {
      throw new Error('Permisos insuficientes');
    }
  }

  private deleteResponseStatus(result: any) {
    if (result?.success !== false) return HttpStatus.OK;

    const message = String(result?.message ?? '').toLowerCase();
    if (message.includes('no encontrado') || message.includes('no encontrada')) {
      return HttpStatus.NOT_FOUND;
    }

    return HttpStatus.CONFLICT;
  }

  private errorStatus(err: any) {
    const message = String(err?.message ?? '').toLowerCase();
    if (message.includes('token') || message.includes('permiso')) {
      return HttpStatus.UNAUTHORIZED;
    }
    if (message.includes('no encontrado') || message.includes('no encontrada')) {
      return HttpStatus.NOT_FOUND;
    }
    return HttpStatus.BAD_REQUEST;
  }

  // --- Cines ---
  @Get('cines')
  async getAllCines(@Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.getAllCines();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('cines')
  async createCine(@Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.createCine(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('cines/:id')
  async updateCine(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.updateCine(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('cines/:id')
  async deleteCine(@Param('id', ParseIntPipe) id: number, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.deleteCine(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  // --- Salas ---
  @Get('salas')
  async getAllSalas(@Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.getAllSalas();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('salas')
  async createSala(@Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.createSala(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('salas/:id')
  async updateSala(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.updateSala(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('salas/:id')
  async deleteSala(@Param('id', ParseIntPipe) id: number, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.deleteSala(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  // --- Funciones ---
  @Get('funciones')
  async getAllFunciones(@Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.getAllFunciones();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('funciones')
  async createFuncion(@Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.createFuncion(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('funciones/:id')
  async updateFuncion(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.updateFuncion(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('funciones/:id')
  async deleteFuncion(@Param('id', ParseIntPipe) id: number, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      await this.checkAdmin(authHeader);
      const result = await this.adminService.deleteFuncion(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }
}
