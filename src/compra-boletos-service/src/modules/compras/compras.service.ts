import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Compra } from '../../models/compra.model';
import { Pago } from '../../models/pago.model';
import { Boleto } from '../../models/boleto.model';
import { SeleccionAsientosClient } from '../../grpc/seleccion-asientos.client';
import { PagosService } from '../pagos/pagos.service';
import { Publisher } from '../../rabbitmq/publisher';

@Injectable()
export class ComprasService {
  constructor(
    @InjectRepository(Compra) private compraRepo: Repository<Compra>,
    @InjectRepository(Pago) private pagoRepo: Repository<Pago>,
    @InjectRepository(Boleto) private boletoRepo: Repository<Boleto>,
    private seleccionClient: SeleccionAsientosClient,
    private pagosService: PagosService,
    private publisher: Publisher,
  ) {}

  async realizarCompra(data: {
    nitCliente: string;
    nombreCliente: string;
    direccion: string;
    reservaId: string;
    funcionId: string;
    salaId: string;
    asientosIds: string[];
  }) {
    const reserva = await this.seleccionClient.obtenerReserva(data.reservaId);
    if (!reserva || reserva.estado !== 'pending_payment') {
      throw new BadRequestException('Reserva no valida o expirada');
    }
    const PRECIO_POR_ASIENTO = 5000;
    const total = PRECIO_POR_ASIENTO * data.asientosIds.length;

    const compra = this.compraRepo.create({
      nitCliente: data.nitCliente,
      nombreCliente: data.nombreCliente,
      direccion: data.direccion,
      estado: 'COMPLETADA',
      total,
    });
    const savedCompra = await this.compraRepo.save(compra);

    const pagoResult = await this.pagosService.procesarPago(total, 'credito');

    const pago = this.pagoRepo.create({
      idCompra: savedCompra.id,
      estado: pagoResult.aprobado ? 'COMPLETADO' : 'FALLIDO',
      tipoTarjeta: 'credito',
      monto: total,
    });
    await this.pagoRepo.save(pago);

    const boletos: Boleto[] = [];
    for (const asientoId of data.asientosIds) {
      const boleto = this.boletoRepo.create({
        idCompra: savedCompra.id,
        idAsiento: Number(asientoId),
        idSala: Number(data.salaId),
        idFuncion: Number(data.funcionId),
        codigoQR: this.generarQR(savedCompra.id, asientoId),
      });
      boletos.push(await this.boletoRepo.save(boleto));
    }

    await this.publisher.publishPagoConfirmado(data.reservaId);

    return {
      success: true,
      compraId: savedCompra.id,
      boletos: boletos.map((b) => ({
        id: b.id,
        idCompra: b.idCompra,
        idAsiento: b.idAsiento,
        idSala: b.idSala,
        idFuncion: b.idFuncion,
        codigoQR: b.codigoQR,
      })),
      mensaje: 'Compra realizada exitosamente',
    };
  }

  async cancelarCompra(compraId: number) {
    const compra = await this.compraRepo.findOne({ where: { id: compraId } });
    if (!compra) throw new NotFoundException('Compra no encontrada');

    compra.estado = 'CANCELADA';
    await this.compraRepo.save(compra);

    return { success: true, mensaje: 'Compra cancelada' };
  }

  async consultarCompra(compraId: number) {
    const compra = await this.compraRepo.findOne({
      where: { id: compraId },
      relations: ['boletos'],
    });
    if (!compra) throw new NotFoundException('Compra no encontrada');

    return {
      id: compra.id,
      nitCliente: compra.nitCliente,
      nombreCliente: compra.nombreCliente,
      direccion: compra.direccion,
      estado: compra.estado,
      total: Number(compra.total),
      fechaCompra: compra.fechaCompra.toISOString(),
      boletos: (compra.boletos || []).map((b) => ({
        id: b.id,
        idCompra: b.idCompra,
        idAsiento: b.idAsiento,
        idSala: b.idSala,
        idFuncion: b.idFuncion,
        codigoQR: b.codigoQR,
      })),
    };
  }

  private generarQR(compraId: number, asientoId: string): string {
    const raw = `COMPRA:${compraId}|ASIENTO:${asientoId}|TS:${Date.now()}`;
    return Buffer.from(raw).toString('base64').slice(0, 200);
  }
}
