import { UnauthorizedException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { AuthGuard } from '../../../../src/common/guards/auth.guard';

function createContext(headers: Record<string, string> = {}) {
  const request: any = { headers };
  return {
    request,
    context: {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as any,
  };
}

describe('AuthGuard', () => {
  let reflector: any;
  let grpcService: any;
  let guard: AuthGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    grpcService = { validateToken: jest.fn() };
    const client = { getService: jest.fn(() => grpcService) };
    guard = new AuthGuard(client as any, reflector);
    guard.onModuleInit();
  });

  it('permite rutas publicas sin token', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const { context } = createContext();

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(grpcService.validateToken).not.toHaveBeenCalled();
  });

  it('rechaza cuando no existe authorization header', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const { context } = createContext();

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('valida token bearer y asigna request.user', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    grpcService.validateToken.mockReturnValue(of({ id: 1, rol: 'admin' }));
    const { context, request } = createContext({ authorization: 'Bearer token-valido' });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(grpcService.validateToken).toHaveBeenCalledWith({
      access_token: 'token-valido',
      accessToken: 'token-valido',
    });
    expect(request.user).toEqual({ id: 1, rol: 'admin' });
  });

  it('rechaza tokens invalidos', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    grpcService.validateToken.mockReturnValue(throwError(() => new Error('invalid')));
    const { context } = createContext({ authorization: 'Bearer token-invalido' });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
