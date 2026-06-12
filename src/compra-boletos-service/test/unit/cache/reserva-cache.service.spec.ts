import { ReservaCacheService } from '../../../src/cache/reserva-cache.service';

describe('ReservaCacheService', () => {
  let service: ReservaCacheService;
  let nowSpy: jest.SpyInstance<number, []>;

  beforeEach(() => {
    service = new ReservaCacheService();
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1000);
  });

  afterEach(() => {
    nowSpy.mockRestore();
  });

  it('guarda, obtiene y elimina reservas vigentes', () => {
    const reserva = {
      reservaId: 'r1',
      usuarioId: 'u1',
      funcionId: 'f1',
      salaId: 's1',
      asientos: ['A1'],
      expiraEn: '2026-06-11T18:00:00.000Z',
      estado: 'pending_payment',
    };

    service.save('r1', reserva);

    expect(service.get('r1')).toEqual(reserva);
    service.delete('r1');
    expect(service.get('r1')).toBeNull();
  });

  it('retorna null y limpia reservas expiradas', () => {
    service.save('r1', {
      reservaId: 'r1',
      usuarioId: 'u1',
      funcionId: 'f1',
      salaId: 's1',
      asientos: ['A1'],
      expiraEn: '2026-06-11T18:00:00.000Z',
      estado: 'pending_payment',
    });
    nowSpy.mockReturnValue(700_000);

    expect(service.get('r1')).toBeNull();
  });

  it('limpia entradas expiradas en cleanup', () => {
    service.save('r1', {
      reservaId: 'r1',
      usuarioId: 'u1',
      funcionId: 'f1',
      salaId: 's1',
      asientos: ['A1'],
      expiraEn: '2026-06-11T18:00:00.000Z',
      estado: 'pending_payment',
    });
    nowSpy.mockReturnValue(700_000);

    (service as any).cleanup();

    expect(service.get('r1')).toBeNull();
  });
});
