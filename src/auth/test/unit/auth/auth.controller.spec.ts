import { AuthController } from '../../../src/auth/auth.controller';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthController', () => {
  let authService: any;
  let jwtService: any;
  let controller: AuthController;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      updateProfile: jest.fn(),
    };
    jwtService = {
      verify: jest.fn(),
    };
    controller = new AuthController(authService, jwtService);
  });

  it('registra y oculta la contrasena del usuario', async () => {
    authService.register.mockResolvedValue({
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'user',
      contrasena: 'hash',
    });

    await expect(
      controller.register({ nombre: 'Ana', email: 'ana@filmstars.com', contrasena: 'password123' }),
    ).resolves.toEqual({
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'user',
    });
  });

  it('delega login y actualizacion de perfil', async () => {
    authService.login.mockResolvedValue({ access_token: 'jwt' });
    authService.updateProfile.mockResolvedValue({ accessToken: 'nuevo-jwt' });

    await expect(controller.login({ email: 'u@filmstars.com', contrasena: 'secret' })).resolves.toEqual({
      access_token: 'jwt',
    });
    await expect(controller.updateProfile({ id: 1, nombre: 'Nuevo' })).resolves.toEqual({
      accessToken: 'nuevo-jwt',
    });
    expect(authService.updateProfile).toHaveBeenCalledWith(1, { nombre: 'Nuevo' });
  });

  it('valida tokens y retorna claims seguros', async () => {
    jwtService.verify.mockReturnValue({
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'admin',
      iat: 123,
    });

    await expect(controller.validateToken({ access_token: 'jwt' })).resolves.toEqual({
      id: 1,
      nombre: 'Ana',
      email: 'ana@filmstars.com',
      rol: 'admin',
    });
  });

  it('rechaza tokens invalidos', async () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('expired');
    });

    await expect(controller.validateToken({ accessToken: 'jwt-vencido' })).rejects.toThrow(
      'Token inválido o expirado',
    );
  });
});
