import { ConflictException, HttpException } from '@nestjs/common';
import { ReservaService } from '../../../src/reserva/reserva.service';

describe('ReservaService', () => {
  let repo: any;
  let service: ReservaService;
  let nowSpy: jest.SpyInstance<number, []>;

  beforeEach(() => {
    repo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'reserva-1', ...data })),
      save: jest.fn(async (data) => data),
    };
    service = new ReservaService(repo);
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(new Date('2026-06-11T18:00:00Z').getTime());
  });

  afterEach(() => {
    nowSpy.mockRestore();
  });

  it('obtiene mapa con asientos reservados activos', async () => {
    repo.find.mockResolvedValue([{ asientos: ['A1'] }, { asientos: ['B2', 'B3'] }]);

    await expect(service.obtenerMapa('s1', 'f1')).resolves.toEqual({
      salaId: 's1',
      funcionId: 'f1',
      asientos_reservados: ['A1', 'B2', 'B3'],
      mensaje: 'Frontend gestiona disposición física',
    });
  });

  it('rechaza seleccion cuando hay asientos ocupados', async () => {
    repo.find.mockResolvedValue([{ asientos: ['A1', 'A2'] }]);

    await expect(
      service.seleccionarYReservar({
        salaId: 's1',
        usuarioId: 'u1',
        funcionId: 'f1',
        asientosIds: ['A1', 'C3'],
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('crea reserva temporal cuando los asientos estan disponibles', async () => {
    repo.find.mockResolvedValue([]);

    await expect(
      service.seleccionarYReservar({
        salaId: 's1',
        usuarioId: 'u1',
        funcionId: 'f1',
        asientosIds: ['A1', 'A2'],
      }),
    ).resolves.toEqual({
      success: true,
      reservaId: 'reserva-1',
      salaId: 's1',
      usuarioId: 'u1',
      funcionId: 'f1',
      asientos: ['A1', 'A2'],
      expiraEn: '2026-06-11T18:10:00.000Z',
      mensaje: 'Asientos reservados temporalmente por 10 minutos',
    });
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'pending_payment',
        fechaExpiracion: new Date('2026-06-11T18:10:00.000Z'),
      }),
    );
  });

  it('confirma solo reservas pendientes', async () => {
    const reserva = { id: 'r1', estado: 'pending_payment' };
    repo.findOne.mockResolvedValueOnce(reserva).mockResolvedValueOnce(null);

    await service.confirmarReserva('r1');
    await service.confirmarReserva('r2');

    expect(repo.save).toHaveBeenCalledWith({ id: 'r1', estado: 'confirmed' });
  });

  it('cancela y consulta reservas existentes', async () => {
    repo.findOne.mockResolvedValueOnce({ id: 'r1', estado: 'pending_payment' }).mockResolvedValueOnce({ id: 'r1' });

    await expect(service.cancelarReserva('r1')).resolves.toEqual({
      success: true,
      reservaId: 'r1',
      mensaje: 'Reserva cancelada',
    });
    await expect(service.obtenerReserva('r1')).resolves.toEqual({ id: 'r1' });
  });

  it('rechaza cancelar o consultar reservas inexistentes', async () => {
    repo.findOne.mockResolvedValue(null);

    await expect(service.cancelarReserva('r404')).rejects.toBeInstanceOf(HttpException);
    await expect(service.obtenerReserva('r404')).rejects.toBeInstanceOf(HttpException);
  });

  it('marca un asiento confirmado como en uso', async () => {
    const reserva = { id: 'r1', funcionId: 'f1', estado: 'confirmed', asientos: ['A1', 'A2'], asientosEnUso: ['A1'] };
    repo.find.mockResolvedValue([reserva]);

    await expect(service.marcarAsientoEnUso('f1', 'A2')).resolves.toEqual({
      success: true,
      mensaje: 'Asiento marcado como en uso',
    });
    expect(repo.save).toHaveBeenCalledWith({
      ...reserva,
      asientosEnUso: ['A1', 'A2'],
    });
  });

  it('no guarda de nuevo un asiento ya marcado como en uso', async () => {
    repo.find.mockResolvedValue([
      { id: 'r1', funcionId: 'f1', estado: 'confirmed', asientos: ['A1'], asientosEnUso: ['A1'] },
    ]);

    await expect(service.marcarAsientoEnUso('f1', 'A1')).resolves.toEqual({
      success: true,
      mensaje: 'Asiento marcado como en uso',
    });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('rechaza marcar un asiento no encontrado en reservas confirmadas', async () => {
    repo.find.mockResolvedValue([{ id: 'r1', asientos: ['A1'], asientosEnUso: [] }]);

    await expect(service.marcarAsientoEnUso('f1', 'B2')).rejects.toBeInstanceOf(HttpException);
  });
});
