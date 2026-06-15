import { QueryFailedError } from 'typeorm';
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
      find: jest.fn(),
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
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

  describe('findAll', () => {
    it('retorna solo peliculas activas', async () => {
      repo.find.mockResolvedValue([{ id: 1, activa: true }, { id: 2, activa: true }]);

      const result = await service.findAll();

      expect(result).toHaveLength(2);
      expect(repo.find).toHaveBeenCalledWith({ where: { activa: true } });
    });
  });

  describe('findAllAdmin', () => {
    it('retorna todas sin filtro ordenadas por id DESC', async () => {
      repo.find.mockResolvedValue([{ id: 3 }, { id: 2 }, { id: 1 }]);

      const result = await service.findAllAdmin();

      expect(result).toHaveLength(3);
      expect(repo.find).toHaveBeenCalledWith({ order: { id: 'DESC' } });
    });
  });

  describe('findByCategoria', () => {
    it('filtra por categoria en mayusculas y activas', async () => {
      repo.find.mockResolvedValue([{ id: 1, categoria: 'ESTRENO', activa: true }]);

      const result = await service.findByCategoria('estreno');

      expect(result).toHaveLength(1);
      expect(repo.find).toHaveBeenCalledWith({
        where: { categoria: 'ESTRENO', activa: true },
      });
    });
  });

  describe('createBulk', () => {
    beforeEach(() => {
      repo.find.mockResolvedValue([]);
      repo.save.mockImplementation((data) => Promise.resolve(data));
    });

    it('rechaza array vacio', async () => {
      await expect(service.createBulk([])).rejects.toThrow('al menos una pelicula');
    });

    it('rechaza no-array', async () => {
      await expect(service.createBulk(null as any)).rejects.toThrow('al menos una pelicula');
    });

    it('inserta peliculas validas', async () => {
      const input = [{ titulo: 'Matrix', categoria: 'ESTRENO', duracion: 120 }];

      const result = await service.createBulk(input);

      expect(result).toHaveLength(1);
      expect(repo.save).toHaveBeenCalled();
    });

    it('detecta titulos duplicados dentro del archivo', async () => {
      const input = [
        { titulo: 'Matrix', categoria: 'ESTRENO' },
        { titulo: 'Matrix', categoria: 'PREVENTA' },
      ];

      await expect(service.createBulk(input)).rejects.toThrow('duplicado');
    });

    it('detecta titulos vacios', async () => {
      const input = [{ titulo: '  ', categoria: 'ESTRENO' }];

      await expect(service.createBulk(input)).rejects.toThrow('titulo vacio');
    });

    it('detecta categoria vacia', async () => {
      const input = [{ titulo: 'Matrix', categoria: '' }];

      await expect(service.createBulk(input)).rejects.toThrow('categoria vacia');
    });

    it('detecta categoria invalida', async () => {
      const input = [{ titulo: 'Matrix', categoria: 'INVALIDA' }];

      await expect(service.createBulk(input)).rejects.toThrow('no valida');
    });

    it('detecta fecha_estreno con formato invalido', async () => {
      const input = [{ titulo: 'Matrix', categoria: 'ESTRENO', fecha_estreno: '12-2026-01' }];

      await expect(service.createBulk(input)).rejects.toThrow('fecha_estreno invalida');
    });

    it('detecta duracion negativa', async () => {
      const input = [{ titulo: 'Matrix', categoria: 'ESTRENO', duracion: -10 }];

      await expect(service.createBulk(input)).rejects.toThrow('duracion invalida');
    });

    it('detecta peliculas ya existentes en BD', async () => {
      repo.find.mockResolvedValue([{ titulo: 'Matrix' }]);
      const input = [{ titulo: 'Matrix', categoria: 'ESTRENO' }];

      await expect(service.createBulk(input)).rejects.toThrow('Ya existen');
    });

    it('parsea error de categoria_check de DB', async () => {
      const dbErr = new QueryFailedError('q', [], new Error('x'));
      (dbErr as any).message = 'error: categoria_check violation';
      repo.save.mockRejectedValue(dbErr);
      const input = [{ titulo: 'Test', categoria: 'ESTRENO' }];

      await expect(service.createBulk(input)).rejects.toThrow('Categoria no valida');
    });

    it('parsea error de duplicate key de DB', async () => {
      const dbErr = new QueryFailedError('q', [], new Error('x'));
      (dbErr as any).message = 'duplicate key value violates unique constraint';
      repo.save.mockRejectedValue(dbErr);
      const input = [{ titulo: 'Test', categoria: 'ESTRENO' }];

      await expect(service.createBulk(input)).rejects.toThrow('duplicados');
    });

    it('parsea error de DB con DETAIL', async () => {
      const dbErr = new QueryFailedError('q', [], new Error('x'));
      (dbErr as any).message = 'some error';
      (dbErr as any).detail = 'DETAIL: Key (titulo)=(Test) already exists.';
      repo.save.mockRejectedValue(dbErr);
      const input = [{ titulo: 'Test', categoria: 'ESTRENO' }];

      await expect(service.createBulk(input)).rejects.toThrow('already exists');
    });

    it('normaliza campos con defaults', async () => {
      const input = [{ titulo: '  Matrix  ', categoria: '  estreno  ', duracion: 0 }];

      const result = await service.createBulk(input);

      expect(result[0]).toMatchObject({
        titulo: 'Matrix',
        categoria: 'ESTRENO',
        duracion: 0,
        activa: true,
      });
    });
  });
});
