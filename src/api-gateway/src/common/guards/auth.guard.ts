import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

interface AuthGrpcService {
  validateToken(data: { access_token: string; accessToken: string }): any;
}

@Injectable()
export class AuthGuard implements CanActivate, OnModuleInit {
  private authService: AuthGrpcService;

  constructor(
    @Inject('AUTH_SERVICE') private client: ClientGrpc,
    private reflector: Reflector,
  ) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthGrpcService>('AuthService');
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];
    if (!authHeader) throw new UnauthorizedException('Token requerido');

    const token = authHeader.replace('Bearer ', '');
    try {
      const user = await firstValueFrom(
        this.authService.validateToken({ access_token: token, accessToken: token }),
      );
      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
