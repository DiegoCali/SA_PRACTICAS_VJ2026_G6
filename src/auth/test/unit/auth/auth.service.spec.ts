import { UnauthorizedException } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { AuthService } from '../../../src/auth/auth.service';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: any;
  let jwtService: any;

  beforeEach(() => {
    usersRepository = {
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 10, rol: 'user', ...data })),
      save: jest.fn(async (data) => data),
    };
    jwtService = { sign: jest.fn(() => 'jwt-token') };
    service = new AuthService(usersRepository, jwtService);
    jest.mocked(bcrypt.hash).mockResolvedValue('hashed' as never);
    jest.mocked(bcrypt.compare).mockResolvedValue(true as never);
  });

  it('crea usuario admin durante inicializacion si no existe', async () => {
    usersRepository.findOne.mockResolvedValue(null);

    await service.onModuleInit();

    expect(usersRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Admin',
        email: 'admin@filmstars.com',
        contrasena: 'hashed',
        rol: 'admin',
      }),
    );
  });

  it('no duplica usuario admin si ya existe', async () => {
    usersRepository.findOne.mockResolvedValue({ id: 1 });

    await service.onModuleInit();

    expect(usersRepository.save).not.toHaveBeenCalled();
  });

  it('registra usuarios con contrasena hasheada', async () => {
    usersRepository.findOne.mockResolvedValue(null);

    await expect(
      service.register({ nombre: 'Ana', email: 'ana@filmstars.com', contrasena: 'password123' }),
    ).resolves.toEqual(
      expect.objectContaining({
        email: 'ana@filmstars.com',
        contrasena: 'hashed',
      }),
    );
  });

  it('rechaza emails duplicados', async () => {
    usersRepository.findOne.mockResolvedValue({ id: 1 });

    await expect(
      service.register({ nombre: 'Ana', email: 'ana@filmstars.com', contrasena: 'password123' }),
    ).rejects.toBeInstanceOf(RpcException);
  });

  it('inicia sesion y emite token con claims', async () => {
    usersRepository.findOne.mockResolvedValue({
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'admin',
      contrasena: 'hashed',
    });

    await expect(service.login({ email: 'ana@filmstars.com', contrasena: 'password123' })).resolves.toEqual({
      access_token: 'jwt-token',
      accessToken: 'jwt-token',
    });
    expect(jwtService.sign).toHaveBeenCalledWith({
      id: 1,
      nombre: 'Ana',
      rol: 'admin',
      email: 'ana@filmstars.com',
    });
  });

  it('rechaza login con credenciales invalidas', async () => {
    usersRepository.findOne.mockResolvedValue({ contrasena: 'hashed' });
    jest.mocked(bcrypt.compare).mockResolvedValue(false as never);

    await expect(service.login({ email: 'ana@filmstars.com', contrasena: 'bad' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('actualiza perfil y emite un nuevo token', async () => {
    const user = {
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'user',
      contrasena: 'old-hash',
    };
    usersRepository.findOne.mockResolvedValue(user);

    await expect(
      service.updateProfile(1, {
        nombre: 'Ana Nueva',
        email: 'ana.nueva@filmstars.com',
        contrasena: 'newpass',
        contrasenaActual: 'oldpass',
      }),
    ).resolves.toEqual({ access_token: 'jwt-token', accessToken: 'jwt-token' });
    expect(usersRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Ana Nueva',
        email: 'ana.nueva@filmstars.com',
        contrasena: 'hashed',
      }),
    );
  });

  it('rechaza actualizacion de perfil inexistente o password invalido', async () => {
    usersRepository.findOne.mockResolvedValueOnce(null);
    await expect(service.updateProfile(1, { nombre: 'X' })).rejects.toBeInstanceOf(UnauthorizedException);

    usersRepository.findOne.mockResolvedValueOnce({ id: 1, contrasena: 'hash' });
    await expect(service.updateProfile(1, { contrasena: 'newpass' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    usersRepository.findOne.mockResolvedValueOnce({ id: 1, contrasena: 'hash' });
    jest.mocked(bcrypt.compare).mockResolvedValue(false as never);
    await expect(
      service.updateProfile(1, { contrasena: 'newpass', contrasenaActual: 'bad' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
