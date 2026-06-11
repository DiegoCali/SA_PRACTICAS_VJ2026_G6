import { of, throwError } from 'rxjs';
import { FuncionService } from '../../../src/funcion/funcion.service';

function createQueryBuilder(funciones: any[]) {
  return {
    innerJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue(funciones),
  };
}

describe('FuncionService', () => {
  let funcionRepo: any;
  let peliculasGrpc: any;
  let service: FuncionService;

  beforeEach(() => {
    peliculasGrpc = { getPeliculaById: jest.fn() };
    const client = { getService: jest.fn(() => peliculasGrpc) };
    funcionRepo = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
    };
    service = new FuncionService(funcionRepo, client as any);
    service.onModuleInit();
  });

  it('consulta funciones por cine, fecha y tipo de pelicula', async () => {
    const funciones = [
      { id: 1, peliculaId: 10, sala: { nombre: 'Sala 1' } },
      { id: 2, peliculaId: 11, sala: { nombre: 'Sala 2' } },
    ];
    const qb = createQueryBuilder(funciones);
    funcionRepo.createQueryBuilder.mockReturnValue(qb);
    peliculasGrpc.getPeliculaById.mockImplementation(({ id }) =>
      of(id === 10 ? { titulo: 'Pelicula A', categoria: 'ESTRENO' } : { titulo: 'Pelicula B', categoria: 'REESTRENO' }),
    );

    await expect(service.findByCine(5, '2026-06-11', 'ESTRENO')).resolves.toEqual([
      {
        funcion: funciones[0],
        salaNombre: 'Sala 1',
        tituloPelicula: 'Pelicula A',
        tipoPelicula: 'ESTRENO',
      },
    ]);
    expect(qb.andWhere).toHaveBeenCalledWith('f.horario >= :start AND f.horario < :end', expect.any(Object));
  });

  it('usa datos vacios cuando falla el servicio de peliculas', async () => {
    const funciones = [{ id: 1, peliculaId: 10, sala: { nombre: 'Sala 1' } }];
    funcionRepo.createQueryBuilder.mockReturnValue(createQueryBuilder(funciones));
    peliculasGrpc.getPeliculaById.mockReturnValue(throwError(() => new Error('grpc down')));

    await expect(service.findByCine(5)).resolves.toEqual([
      {
        funcion: funciones[0],
        salaNombre: 'Sala 1',
        tituloPelicula: '',
        tipoPelicula: '',
      },
    ]);
  });

  it('retorna detalle de funcion o null si no existe', async () => {
    const funcion = { id: 1, peliculaId: 10, sala: { id: 2 } };
    funcionRepo.findOne.mockResolvedValueOnce(funcion).mockResolvedValueOnce(null);
    peliculasGrpc.getPeliculaById.mockReturnValue(of({ titulo: 'Pelicula A', categoria: 'PREVENTA' }));

    await expect(service.findDetalle(1)).resolves.toEqual({
      funcion,
      sala: { id: 2 },
      tituloPelicula: 'Pelicula A',
      tipoPelicula: 'PREVENTA',
    });
    await expect(service.findDetalle(404)).resolves.toBeNull();
  });

  it('retorna detalle con pelicula vacia si falla gRPC', async () => {
    const funcion = { id: 1, peliculaId: 10, sala: { id: 2 } };
    funcionRepo.findOne.mockResolvedValue(funcion);
    peliculasGrpc.getPeliculaById.mockReturnValue(throwError(() => new Error('grpc down')));

    await expect(service.findDetalle(1)).resolves.toEqual({
      funcion,
      sala: { id: 2 },
      tituloPelicula: '',
      tipoPelicula: '',
    });
  });
});
