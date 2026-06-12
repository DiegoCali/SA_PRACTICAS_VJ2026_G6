import { PagosService } from '../../../src/pagos/pagos.service';

describe('PagosService', () => {
  it('aprueba pagos simulados', async () => {
    const service = new PagosService();

    await expect(service.procesarPago(100, 'credito')).resolves.toEqual({
      aprobado: true,
      mensaje: 'Pago aprobado',
    });
  });
});
