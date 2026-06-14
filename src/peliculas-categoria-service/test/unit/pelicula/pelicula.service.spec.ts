import { PeliculaService } from '../../../src/pelicula/pelicula.service';

describe('PeliculaService', () => {
  let repo: any;
  let service: PeliculaService;

  beforeEach(() => {
    const qbMock = {
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getRawMany: jest.fn(),
    };
    repo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue(qbMock),
    };
    service = new PeliculaService(repo);
  });

  it('lista peliculas paginadas sin filtros', async () => {
    repo.findAndCount.mockResolvedValue([[{ id: 1, activa: true }], 1]);

    const result = await service.findPaginated({ page: 1, perPage: 10 }, {});

    expect(result).toEqual({
      items: [{ id: 1, activa: true }],
      total: 1,
      page: 1,
      perPage: 10,
      totalPages: 1,
    });
    expect(repo.findAndCount).toHaveBeenCalledWith({
      where: { activa: true },
      skip: 0,
      take: 10,
      order: { id: 'ASC' },
    });
  });

  it('filtra por categoria', async () => {
    repo.findAndCount.mockResolvedValue([[{ id: 1, categoria: 'ESTRENO' }], 1]);

    await service.findPaginated({ page: 1, perPage: 10 }, { categoria: 'ESTRENO' });

    expect(repo.findAndCount).toHaveBeenCalledWith({
      where: { activa: true, categoria: 'ESTRENO' },
      skip: 0,
      take: 10,
      order: { id: 'ASC' },
    });
  });

  it('retorna generos distintos', async () => {
    repo.createQueryBuilder().getRawMany.mockResolvedValue([
      { genero: 'Acción' },
      { genero: 'Drama' },
    ]);

    const result = await service.findDistinctGeneros();

    expect(result).toEqual(['Acción', 'Drama']);
  });

  it('filtra por genero y texto', async () => {
    repo.findAndCount.mockResolvedValue([[], 0]);

    await service.findPaginated({ page: 1, perPage: 10 }, { genero: 'Acción', q: 'matrix' });

    expect(repo.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ activa: true, genero: 'Acción' }),
      }),
    );
  });

  it('busca pelicula activa por id', async () => {
    repo.findOne.mockResolvedValue({ id: 7 });

    await expect(service.findById(7)).resolves.toEqual({ id: 7 });
    expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 7, activa: true } });
  });
});
