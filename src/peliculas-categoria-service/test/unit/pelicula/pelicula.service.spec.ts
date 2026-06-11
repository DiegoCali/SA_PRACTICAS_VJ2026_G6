import { PeliculaService } from '../../../src/pelicula/pelicula.service';

describe('PeliculaService', () => {
  let repo: any;
  let service: PeliculaService;

  beforeEach(() => {
    repo = {
      find: jest.fn(),
      findOne: jest.fn(),
    };
    service = new PeliculaService(repo);
  });

  it('lista peliculas activas', async () => {
    repo.find.mockResolvedValue([{ id: 1, activa: true }]);

    await expect(service.findAll()).resolves.toEqual([{ id: 1, activa: true }]);
    expect(repo.find).toHaveBeenCalledWith({ where: { activa: true } });
  });

  it('busca por categoria normalizada a mayusculas', async () => {
    repo.find.mockResolvedValue([{ id: 1, categoria: 'ESTRENO' }]);

    await expect(service.findByCategoria('estreno')).resolves.toEqual([{ id: 1, categoria: 'ESTRENO' }]);
    expect(repo.find).toHaveBeenCalledWith({ where: { categoria: 'ESTRENO', activa: true } });
  });

  it('busca pelicula activa por id', async () => {
    repo.findOne.mockResolvedValue({ id: 7 });

    await expect(service.findById(7)).resolves.toEqual({ id: 7 });
    expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 7, activa: true } });
  });
});
