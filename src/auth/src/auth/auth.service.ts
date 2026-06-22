
import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async onModuleInit() {
    const adminEmail = 'admin@filmstars.com';
    const existing = await this.usersRepository.findOne({ where: { email: adminEmail } });
    if (!existing) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.usersRepository.save(
        this.usersRepository.create({
          nombre: 'Admin',
          email: adminEmail,
          contrasena: hashedPassword,
          rol: 'admin',
        }),
      );
      console.log('Admin user seeded: admin@filmstars.com');
    }
  }

  async register(registerAuthDto: RegisterAuthDto): Promise<User> {
    const { nombre, email, contrasena } = registerAuthDto;
    const existingUser = await this.usersRepository.findOne({ where: { email } });

    if (existingUser) {
      throw new RpcException({ code: status.ALREADY_EXISTS, message: 'El email ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(contrasena, 10);
    const user = this.usersRepository.create({
      nombre,
      email,
      contrasena: hashedPassword,
    });
    return this.usersRepository.save(user);
  }

  async login(loginAuthDto: LoginAuthDto) {
    const { email, contrasena } = loginAuthDto;
    const user = await this.usersRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(contrasena, user.contrasena))) {
      const payload = { id: user.id, nombre: user.nombre, rol: user.rol, email: user.email };
      const accessToken = this.jwtService.sign(payload);
      return {
        access_token: accessToken,
        accessToken,
      };
    }
    throw new UnauthorizedException('Credenciales inválidas');
  }

  async updateProfile(id: number, updateProfileDto: UpdateProfileDto) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    const { nombre, email, contrasena, contrasenaActual } = updateProfileDto;

    if (contrasena) {
      if (!contrasenaActual) {
        throw new UnauthorizedException('La contraseña actual es requerida para cambiar la contraseña');
      }
      if (!(await bcrypt.compare(contrasenaActual, user.contrasena))) {
        throw new UnauthorizedException('La contraseña actual es incorrecta');
      }
      user.contrasena = await bcrypt.hash(contrasena, 10);
    }

    if (nombre) user.nombre = nombre;
    if (email) user.email = email;

    await this.usersRepository.save(user);

    const payload = { id: user.id, nombre: user.nombre, rol: user.rol, email: user.email };
    const accessToken = this.jwtService.sign(payload);
    return {
      access_token: accessToken,
      accessToken,
    };
  }
}
