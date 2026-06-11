import { CineService } from '../../../src/cine/cine.service';

describe('CineService', () => {
  it('lista cines activos con conteo de funciones futuras', async () => {
    const qb = {
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(4),
    };
    const cineRepo = {
      find: jest.fn(async () => [{ id: 1, nombre: 'FilmStars Centro' }]),
    };
    const funcionRepo = {
      createQueryBuilder: jest.fn(() => qb),
    };
    const service = new CineService(cineRepo as any, funcionRepo as any);

    await expect(service.findByCiudad(10)).resolves.toEqual([
      { cine: { id: 1, nombre: 'FilmStars Centro' }, funcionesCount: 4 },
    ]);
    expect(cineRepo.find).toHaveBeenCalledWith({ where: { ciudadId: 10, activo: true } });
    expect(qb.where).toHaveBeenCalledWith('s.cineId = :cineId', { cineId: 1 });
  });
});
