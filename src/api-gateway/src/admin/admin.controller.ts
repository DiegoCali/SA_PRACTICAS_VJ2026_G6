import { Controller, Get, Post, Body, Put, Param, Delete, Res, HttpStatus, ParseIntPipe } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles } from '../common/decorators/roles.decorator';

@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  private errorStatus(err: any) {
    const message = String(err?.message ?? '').toLowerCase();
    if (message.includes('no encontrado') || message.includes('no encontrada')) {
      return HttpStatus.NOT_FOUND;
    }
    return HttpStatus.BAD_REQUEST;
  }

  private deleteResponseStatus(result: any) {
    if (result?.success !== false) return HttpStatus.OK;
    const message = String(result?.message ?? '').toLowerCase();
    if (message.includes('no encontrado') || message.includes('no encontrada')) {
      return HttpStatus.NOT_FOUND;
    }
    return HttpStatus.CONFLICT;
  }

  // --- Cines ---
  @Get('cines')
  async getAllCines(@Res() res: any) {
    try {
      const result = await this.adminService.getAllCines();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('cines')
  async createCine(@Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.createCine(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('cines/:id')
  async updateCine(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.updateCine(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('cines/:id')
  async deleteCine(@Param('id', ParseIntPipe) id: number, @Res() res: any) {
    try {
      const result = await this.adminService.deleteCine(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  // --- Salas ---
  @Get('salas')
  async getAllSalas(@Res() res: any) {
    try {
      const result = await this.adminService.getAllSalas();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('salas')
  async createSala(@Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.createSala(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('salas/:id')
  async updateSala(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.updateSala(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('salas/:id')
  async deleteSala(@Param('id', ParseIntPipe) id: number, @Res() res: any) {
    try {
      const result = await this.adminService.deleteSala(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  // --- Funciones ---
  @Get('funciones')
  async getAllFunciones(@Res() res: any) {
    try {
      const result = await this.adminService.getAllFunciones();
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Post('funciones')
  async createFuncion(@Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.createFuncion(data);
      return res.status(HttpStatus.CREATED).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Put('funciones/:id')
  async updateFuncion(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Res() res: any) {
    try {
      const result = await this.adminService.updateFuncion(id, data);
      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }

  @Delete('funciones/:id')
  async deleteFuncion(@Param('id', ParseIntPipe) id: number, @Res() res: any) {
    try {
      const result = await this.adminService.deleteFuncion(id);
      return res.status(this.deleteResponseStatus(result)).json(result);
    } catch (err: any) {
      return res.status(this.errorStatus(err)).json({ message: err.message });
    }
  }
}
