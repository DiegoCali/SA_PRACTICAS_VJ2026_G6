import { CiudadService } from '../../../src/ciudad/ciudad.service';

describe('CiudadService', () => {
  it('lista solo ciudades activas', async () => {
    const repo = {
      find: jest.fn(async () => [{ id: 1, activa: true }]),
    };
    const service = new CiudadService(repo as any);

    await expect(service.findActivas()).resolves.toEqual([{ id: 1, activa: true }]);
    expect(repo.find).toHaveBeenCalledWith({ where: { activa: true } });
  });
});
