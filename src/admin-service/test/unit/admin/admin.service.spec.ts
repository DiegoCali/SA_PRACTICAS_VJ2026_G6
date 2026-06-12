import { AdminService } from '../../../src/admin/services/admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let cineRepository: any;
  let salaRepository: any;
  let funcionRepository: any;

  beforeEach(() => {
    cineRepository = {
      find: jest.fn(),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 1, ...data })),
      update: jest.fn(),
      findOneBy: jest.fn(),
      delete: jest.fn(),
    };
    salaRepository = {
      find: jest.fn(),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 2, ...data })),
      update: jest.fn(),
      findOneBy: jest.fn(),
      delete: jest.fn(),
    };
    funcionRepository = {
      find: jest.fn(),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 3, ...data })),
      update: jest.fn(),
      findOneBy: jest.fn(),
      delete: jest.fn(),
    };

    service = new AdminService(cineRepository, salaRepository, funcionRepository);
  });

  it('lista y crea cines', async () => {
    cineRepository.find.mockResolvedValue([{ id: 1 }]);

    await expect(service.getAllCines()).resolves.toEqual({ cines: [{ id: 1 }] });
    await expect(service.createCine({ nombre: 'FilmStars Centro' })).resolves.toEqual({
      id: 1,
      nombre: 'FilmStars Centro',
    });
  });

  it('actualiza un cine existente y rechaza uno inexistente', async () => {
    cineRepository.update.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });
    cineRepository.findOneBy.mockResolvedValue({ id: 1, nombre: 'Actualizado' });

    await expect(service.updateCine({ id: 1, nombre: 'Actualizado' })).resolves.toEqual({
      id: 1,
      nombre: 'Actualizado',
    });
    await expect(service.updateCine({ id: 99 })).rejects.toThrow('Cine no encontrado.');
  });

  it('elimina un cine junto con salas y funciones', async () => {
    salaRepository.find.mockResolvedValue([{ id: 10 }, { id: 11 }]);
    funcionRepository.delete.mockResolvedValue({ affected: 2 });
    salaRepository.delete.mockResolvedValue({ affected: 2 });
    cineRepository.delete.mockResolvedValue({ affected: 1 });

    await expect(service.deleteCine(1)).resolves.toEqual({
      success: true,
      message: 'Cine eliminado correctamente junto con sus salas y funciones.',
    });
    expect(funcionRepository.delete).toHaveBeenCalled();
    expect(salaRepository.delete).toHaveBeenCalledWith({ cine_id: 1 });
  });

  it('reporta cuando no encuentra el cine a eliminar', async () => {
    salaRepository.find.mockResolvedValue([]);
    cineRepository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.deleteCine(99)).resolves.toEqual({
      success: false,
      message: 'Cine no encontrado.',
    });
  });

  it('lista, crea, actualiza y elimina salas', async () => {
    salaRepository.find.mockResolvedValue([{ id: 2 }]);
    salaRepository.update.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });
    salaRepository.findOneBy.mockResolvedValue({ id: 2, nombre: 'Sala 2' });
    salaRepository.delete.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });

    await expect(service.getAllSalas()).resolves.toEqual({ salas: [{ id: 2 }] });
    await expect(service.createSala({ nombre: 'Sala 1' })).resolves.toEqual({ id: 2, nombre: 'Sala 1' });
    await expect(service.updateSala({ id: 2, nombre: 'Sala 2' })).resolves.toEqual({
      id: 2,
      nombre: 'Sala 2',
    });
    await expect(service.updateSala({ id: 404 })).rejects.toThrow('Sala no encontrada.');
    await expect(service.deleteSala(2)).resolves.toEqual({
      success: true,
      message: 'Sala eliminada correctamente junto con sus funciones programadas.',
    });
    await expect(service.deleteSala(404)).resolves.toEqual({
      success: false,
      message: 'Sala no encontrada.',
    });
  });

  it('lista, crea, actualiza y elimina funciones con valores por defecto', async () => {
    funcionRepository.find.mockResolvedValue([{ id: 3 }]);
    funcionRepository.update.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });
    funcionRepository.findOneBy.mockResolvedValue({ id: 3, precio: 55 });
    funcionRepository.delete.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });

    await expect(service.getAllFunciones()).resolves.toEqual({ funciones: [{ id: 3 }] });
    await expect(service.createFuncion({ horario: '2026-06-11T18:00:00Z' })).resolves.toMatchObject({
      id: 3,
      precio: 55,
      formato: '2D',
      idioma: 'ESP',
    });
    await expect(service.updateFuncion({ id: 3, horario: '2026-06-11T19:00:00Z' })).resolves.toEqual({
      id: 3,
      precio: 55,
    });
    await expect(service.updateFuncion({ id: 404, horario: '2026-06-11T19:00:00Z' })).rejects.toThrow(
      'Función no encontrada.',
    );
    await expect(service.deleteFuncion(3)).resolves.toEqual({
      success: true,
      message: 'Función eliminada correctamente.',
    });
    await expect(service.deleteFuncion(404)).resolves.toEqual({
      success: false,
      message: 'Función no encontrada.',
    });
  });
});
