import { Controller, Post, Get, Put, Body, Req, Res, HttpStatus, Inject, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';

interface AuthGrpcService {
  register(data: any): any;
  login(data: any): any;
  updateProfile(data: any): any;
}

@Controller('auth')
export class AuthController implements OnModuleInit {
  private authService: AuthGrpcService;

  constructor(@Inject('AUTH_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthGrpcService>('AuthService');
  }

  @Public()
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

  @Public()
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

  @Roles('user', 'admin')
  @Get('profile')
  getProfile(@Req() req: any, @Res() res: any) {
    return res.status(HttpStatus.OK).json(req.user);
  }

  @Roles('user')
  @Put('profile')
  async updateProfile(@Body() body: any, @Req() req: any, @Res() res: any) {
    try {
      const updateData = { ...body, id: req.user.id };
      const data: any = await firstValueFrom(this.authService.updateProfile(updateData));
      return res.status(HttpStatus.OK).json({
        access_token: data.access_token ?? data.accessToken,
      });
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'Error al actualizar perfil',
        error: error.message || error.details,
      });
    }
  }
}
