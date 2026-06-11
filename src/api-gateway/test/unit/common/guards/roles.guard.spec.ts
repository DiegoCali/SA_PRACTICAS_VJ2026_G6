import { ForbiddenException } from '@nestjs/common';
import { RolesGuard } from '../../../../src/common/guards/roles.guard';

function createContext(user?: any) {
  return {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as any;
}

describe('RolesGuard', () => {
  let reflector: any;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    guard = new RolesGuard(reflector);
  });

  it('permite cuando no hay roles requeridos', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('permite usuarios con rol requerido', () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);

    expect(guard.canActivate(createContext({ id: 1, rol: 'admin' }))).toBe(true);
  });

  it('rechaza usuarios sin rol requerido', () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);

    expect(() => guard.canActivate(createContext({ id: 2, rol: 'user' }))).toThrow(ForbiddenException);
    expect(() => guard.canActivate(createContext())).toThrow(ForbiddenException);
  });
});
