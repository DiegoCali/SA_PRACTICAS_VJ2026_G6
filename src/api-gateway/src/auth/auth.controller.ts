import { Controller, Post, Get, Put, Body, Req, Res, Headers, HttpStatus, Inject, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

interface AuthGrpcService {
  register(data: any): any;
  login(data: any): any;
  validateToken(data: { access_token?: string; accessToken?: string }): any;
  updateProfile(data: any): any;
}

@Controller('auth')
export class AuthController implements OnModuleInit {
  private authService: AuthGrpcService;

  constructor(@Inject('AUTH_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthGrpcService>('AuthService');
  }

  @Post('register')
  async register(@Body() body: any, @Res() res: any) {
    try {
      const data = await firstValueFrom(this.authService.register(body));
      return res.status(HttpStatus.CREATED).json(data);
    } catch (error) {
      const errorDetails = String(error?.details || '');
      const errorMessage = String(error?.message || '');
      const errorText = `${errorDetails} ${errorMessage}`.trim();
      const isDuplicateEmail =
        errorText.includes('El email ya está registrado') ||
        errorText.includes('duplicate key value') ||
        errorText.includes('already exists');

      return res.status(isDuplicateEmail ? HttpStatus.CONFLICT : HttpStatus.BAD_REQUEST).json({
        message: isDuplicateEmail ? 'El email ya está registrado' : 'Error en el registro',
        error: errorDetails || errorMessage,
      });
    }
  }

  @Post('login')
  async login(@Body() body: any, @Res() res: any) {
    try {
      const data: any = await firstValueFrom(this.authService.login(body));
      return res.status(HttpStatus.OK).json({
        access_token: data.access_token ?? data.accessToken,
      });
    } catch (error) {
      return res.status(HttpStatus.UNAUTHORIZED).json({
        message: 'Credenciales inválidas',
        error: error.message || error.details,
      });
    }
  }

  @Get('profile')
  async getProfile(@Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      if (!authHeader) throw new Error('Token requerido');
      const token = authHeader.replace('Bearer ', '');
      const data = await firstValueFrom(this.authService.validateToken({ access_token: token, accessToken: token }));
      return res.status(HttpStatus.OK).json(data);
    } catch (error) {
      return res.status(HttpStatus.UNAUTHORIZED).json({
        message: 'No autorizado',
        error: error.message || error.details,
      });
    }
  }

  @Put('profile')
  async updateProfile(@Body() body: any, @Headers('authorization') authHeader: string, @Res() res: any) {
    try {
      if (!authHeader) throw new Error('Token requerido');
      const token = authHeader.replace('Bearer ', '');
      
      // Primero validamos el token para obtener el id del usuario
      const user = await firstValueFrom(this.authService.validateToken({ access_token: token, accessToken: token })) as any;
      
      // Agregamos el id al body para enviarlo al microservicio
      const updateData = { ...body, id: user.id };
      
      const data: any = await firstValueFrom(this.authService.updateProfile(updateData));
      return res.status(HttpStatus.OK).json({
        access_token: data.access_token ?? data.accessToken,
      });
    } catch (error) {
      return res.status(HttpStatus.UNAUTHORIZED).json({
        message: 'No autorizado o error al actualizar perfil',
        error: error.message || error.details,
      });
    }
  }
}
