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
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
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

  it('genera numero de asiento estable para codigos no estandar', async () => {
    cache.get.mockResolvedValue({ reservaId: 'r1', estado: 'pending_payment' });

    await service.realizarCompra({
      nitCliente: 'CF',
      nombreCliente: 'Ana',
      direccion: 'Ciudad',
      reservaId: 'r1',
      funcionId: '7',
      salaId: '3',
      asientosIds: ['VIP-1'],
      precioUnitario: 60,
    });

    expect(boletoRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        idAsiento: expect.any(Number),
      }),
    );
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
      boletos: [{ id: 1, idCompra: 50, idAsiento: 1, idSala: 2, idFuncion: 3, codigoQR: 'qr', usado: false, fechaUso: null }],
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
      boletos: [
        {
          id: '1',
          idCompra: 50,
          idAsiento: 1,
          idSala: 2,
          idFuncion: 3,
          codigoQR: 'qr',
          usado: false,
          fechaUso: '',
          fechaCompra: '',
        },
      ],
    });
  });

  it('valida boletos por QR y rechaza no encontrados o usados', async () => {
    boletoRepo.findOne.mockResolvedValueOnce(null);

    await expect(service.validarBoleto('missing')).resolves.toEqual({
      success: false,
      codigo: 'NO_ENCONTRADO',
      mensaje: 'Boleto no encontrado',
      boleto: null,
    });

    boletoRepo.findOne.mockResolvedValueOnce({
      id: 3,
      publicId: 'pub-3',
      idCompra: 50,
      idAsiento: 1,
      idSala: 2,
      idFuncion: 3,
      codigoQR: 'used',
      usado: true,
      fechaUso: null,
    });

    await expect(service.validarBoleto('used')).resolves.toMatchObject({
      success: false,
      codigo: 'YA_USADO',
      boleto: { id: 'pub-3' },
    });
  });

  it('marca boletos como usados por QR o ID visible', async () => {
    const updateBuilder = {
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      execute: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    boletoRepo.createQueryBuilder.mockReturnValue(updateBuilder);

    boletoRepo.findOne
      .mockResolvedValueOnce({
        id: 3,
        publicId: 'pub-3',
        idCompra: 50,
        idAsiento: 1,
        idSala: 2,
        idFuncion: 3,
        codigoQR: 'qr',
        usado: false,
        fechaUso: null,
      })
      .mockResolvedValueOnce({
        id: 3,
        publicId: 'pub-3',
        idCompra: 50,
        idAsiento: 1,
        idSala: 2,
        idFuncion: 3,
        codigoQR: 'qr',
        usado: true,
        fechaUso: new Date('2026-06-11T18:30:00Z'),
      })
      .mockResolvedValueOnce({
        id: 4,
        publicId: 'pub-4',
        idCompra: 51,
        idAsiento: 2,
        idSala: 2,
        idFuncion: 3,
        codigoQR: 'qr-4',
        usado: false,
        fechaUso: null,
      })
      .mockResolvedValueOnce({
        id: 4,
        publicId: 'pub-4',
        idCompra: 51,
        idAsiento: 2,
        idSala: 2,
        idFuncion: 3,
        codigoQR: 'qr-4',
        usado: true,
        fechaUso: new Date('2026-06-11T18:31:00Z'),
      });

    await expect(service.validarBoleto('qr')).resolves.toMatchObject({
      success: true,
      codigo: 'OK',
      boleto: { id: 'pub-3', usado: true },
    });
    await expect(service.validarBoletoPorId('pub-4')).resolves.toMatchObject({
      success: true,
      codigo: 'OK',
      boleto: { id: 'pub-4', usado: true },
    });
  });

  it('devuelve boleto ya usado si el update atomico no afecta filas', async () => {
    const updateBuilder = {
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      execute: jest.fn().mockResolvedValue({ affected: 0 }),
    };
    boletoRepo.createQueryBuilder.mockReturnValue(updateBuilder);
    boletoRepo.findOne.mockResolvedValueOnce({
      id: 3,
      publicId: 'pub-3',
      idCompra: 50,
      idAsiento: 1,
      idSala: 2,
      idFuncion: 3,
      codigoQR: 'qr',
      usado: false,
      fechaUso: null,
    });

    await expect(service.validarBoleto('qr')).resolves.toEqual({
      success: false,
      codigo: 'YA_USADO',
      mensaje: 'Boleto ya fue utilizado',
      boleto: null,
    });
  });

  it('rechaza o detecta usados al validar por ID visible', async () => {
    boletoRepo.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 5,
        publicId: 'pub-5',
        idCompra: 50,
        idAsiento: 1,
        idSala: 2,
        idFuncion: 3,
        codigoQR: 'qr-5',
        usado: true,
        fechaUso: null,
      });

    await expect(service.validarBoletoPorId('missing')).resolves.toEqual({
      success: false,
      codigo: 'NO_ENCONTRADO',
      mensaje: 'Boleto no encontrado',
      boleto: null,
    });
    await expect(service.validarBoletoPorId('pub-5')).resolves.toMatchObject({
      success: false,
      codigo: 'YA_USADO',
      boleto: { id: 'pub-5' },
    });
  });

  it('busca boletos por id publico y mapea campos crudos de postgres', async () => {
    const query = {
      innerJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([
        {
          internalid: 7,
          publicid: 'pub-7',
          idcompra: 52,
          idasiento: 109,
          idsala: 3,
          idfuncion: 8,
          codigoqr: 'qr-7',
          usado: false,
          fechauso: null,
          fechacompra: new Date('2026-06-11T18:00:00Z'),
        },
      ]),
    };
    boletoRepo.createQueryBuilder.mockReturnValue(query);

    await expect(service.buscarBoletos({ boletoId: 'pub-7' })).resolves.toEqual({
      boletos: [
        {
          id: 'pub-7',
          idCompra: 52,
          idAsiento: 109,
          idSala: 3,
          idFuncion: 8,
          codigoQR: 'qr-7',
          usado: false,
          fechaUso: '',
          fechaCompra: '2026-06-11T18:00:00.000Z',
        },
      ],
    });
    expect(query.andWhere).toHaveBeenCalledWith('boleto.public_id = :boletoId', { boletoId: 'pub-7' });
  });

  it('busca boletos por id numerico y rango de fechas', async () => {
    const query = {
      innerJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([]),
    };
    boletoRepo.createQueryBuilder.mockReturnValue(query);

    await expect(
      service.buscarBoletos({
        boletoId: '7',
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-30',
      }),
    ).resolves.toEqual({ boletos: [] });
    expect(query.andWhere).toHaveBeenCalledWith('(boleto.public_id = :boletoId OR boleto.id = :numericBoletoId)', {
      boletoId: '7',
      numericBoletoId: 7,
    });
    expect(query.andWhere).toHaveBeenCalledWith('compra.fecha >= :fechaInicio', {
      fechaInicio: '2026-06-01T00:00:00',
    });
    expect(query.andWhere).toHaveBeenCalledWith('compra.fecha <= :fechaFin', {
      fechaFin: '2026-06-30T23:59:59.999',
    });
  });

  it('rechaza cancelar o consultar compras inexistentes', async () => {
    compraRepo.findOne.mockResolvedValue(null);

    await expect(service.cancelarCompra(404)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.consultarCompra(404)).rejects.toBeInstanceOf(NotFoundException);
  });
});
