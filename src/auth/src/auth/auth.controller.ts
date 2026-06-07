import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtService } from '@nestjs/jwt';

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @GrpcMethod('AuthService', 'Register')
  async register(data: RegisterAuthDto) {
    const user = await this.authService.register(data);
    return {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
    };
  }

  @GrpcMethod('AuthService', 'Login')
  async login(data: LoginAuthDto) {
    return this.authService.login(data);
  }

  @GrpcMethod('AuthService', 'ValidateToken')
  async validateToken(data: { access_token?: string; accessToken?: string }) {
    try {
      const payload = this.jwtService.verify(data.access_token ?? data.accessToken);
      return {
        id: payload.id,
        nombre: payload.nombre,
        email: payload.email,
        rol: payload.rol,
      };
    } catch (e) {
      throw new Error('Token inválido o expirado');
    }
  }

  @GrpcMethod('AuthService', 'UpdateProfile')
  async updateProfile(data: UpdateProfileDto & { id: number }) {
    const { id, ...updateData } = data;
    return this.authService.updateProfile(id, updateData);
  }
}
