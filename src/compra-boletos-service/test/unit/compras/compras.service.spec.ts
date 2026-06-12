import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ComprasService } from '../../../src/compras/compras.service';

describe('ComprasService', () => {
  let service: ComprasService;
  let compraRepo: any;
  let pagoRepo: any;
  let boletoRepo: any;
  let cache: any;
  let pagosService: any;
  let publisher: any;

  beforeEach(() => {
    compraRepo = {
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: data.id ?? 50, fechaCompra: new Date('2026-06-11T18:00:00Z'), ...data })),
      findOne: jest.fn(),
    };
    pagoRepo = {
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 60, ...data })),
    };
    boletoRepo = {
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: Math.floor(Math.random() * 1000), ...data })),
    };
    cache = {
      get: jest.fn(),
      delete: jest.fn(),
    };
    pagosService = { procesarPago: jest.fn(async () => ({ aprobado: true, mensaje: 'Pago aprobado' })) };
    publisher = { publishPagoConfirmado: jest.fn() };

    service = new ComprasService(compraRepo, pagoRepo, boletoRepo, cache, pagosService, publisher);
  });

  it('rechaza compras sin reserva pendiente valida', async () => {
    cache.get.mockResolvedValue(null);

    await expect(
      service.realizarCompra({
        nitCliente: 'CF',
        nombreCliente: 'Ana',
        direccion: 'Ciudad',
        reservaId: 'r1',
        funcionId: '1',
        salaId: '2',
        asientosIds: ['A1'],
        precioUnitario: 55,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('calcula total, procesa pago, emite boletos y confirma reserva', async () => {
    cache.get.mockResolvedValue({ reservaId: 'r1', estado: 'pending_payment' });

    const result = await service.realizarCompra({
      nitCliente: 'CF',
      nombreCliente: 'Ana',
      direccion: 'Ciudad',
      reservaId: 'r1',
      funcionId: '7',
      salaId: '3',
      asientosIds: ['A1', 'B2'],
      precioUnitario: 60,
    });

    expect(compraRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'COMPLETADA',
        total: 120,
      }),
    );
    expect(pagosService.procesarPago).toHaveBeenCalledWith(120, 'credito');
    expect(boletoRepo.save).toHaveBeenCalledTimes(2);
    expect(publisher.publishPagoConfirmado).toHaveBeenCalledWith('r1');
    expect(cache.delete).toHaveBeenCalledWith('r1');
    expect(result).toMatchObject({
      success: true,
      compraId: 50,
      mensaje: 'Compra realizada exitosamente',
    });
    expect(result.boletos).toHaveLength(2);
  });

  it('propaga errores del procesamiento de pago', async () => {
    cache.get.mockResolvedValue({ reservaId: 'r1', estado: 'pending_payment' });
    pagosService.procesarPago.mockRejectedValue(new Error('sin fondos'));

    await expect(
      service.realizarCompra({
        nitCliente: 'CF',
        nombreCliente: 'Ana',
        direccion: 'Ciudad',
        reservaId: 'r1',
        funcionId: '7',
        salaId: '3',
        asientosIds: ['A1'],
        precioUnitario: 60,
      }),
    ).rejects.toThrow('sin fondos');
  });

  it('cancela y consulta compras existentes', async () => {
    const compra = {
      id: 50,
      nitCliente: 'CF',
      nombreCliente: 'Ana',
      direccion: 'Ciudad',
      estado: 'COMPLETADA',
      total: 120,
      fechaCompra: new Date('2026-06-11T18:00:00Z'),
      boletos: [{ id: 1, idCompra: 50, idAsiento: 1, idSala: 2, idFuncion: 3, codigoQR: 'qr' }],
    };
    compraRepo.findOne.mockResolvedValue(compra);

    await expect(service.cancelarCompra(50)).resolves.toEqual({
      success: true,
      mensaje: 'Compra cancelada',
    });
    await expect(service.consultarCompra(50)).resolves.toEqual({
      id: 50,
      nitCliente: 'CF',
      nombreCliente: 'Ana',
      direccion: 'Ciudad',
      estado: 'CANCELADA',
      total: 120,
      fechaCompra: '2026-06-11T18:00:00.000Z',
      boletos: [{ id: 1, idCompra: 50, idAsiento: 1, idSala: 2, idFuncion: 3, codigoQR: 'qr' }],
    });
  });

  it('rechaza cancelar o consultar compras inexistentes', async () => {
    compraRepo.findOne.mockResolvedValue(null);

    await expect(service.cancelarCompra(404)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.consultarCompra(404)).rejects.toBeInstanceOf(NotFoundException);
  });
});
