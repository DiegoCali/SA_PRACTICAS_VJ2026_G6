import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Compra } from './entities/compra.entity';
import { Pago } from '../pagos/entities/pago.entity';
import { Boleto } from './entities/boleto.entity';
import { ReservaCacheService } from '../cache/reserva-cache.service';
import { PagosService } from '../pagos/pagos.service';
import { Publisher } from '../rabbitmq/publisher';

@Injectable()
export class ComprasService {
  private readonly logger = new Logger(ComprasService.name);

  constructor(
    @InjectRepository(Compra) private compraRepo: Repository<Compra>,
    @InjectRepository(Pago) private pagoRepo: Repository<Pago>,
    @InjectRepository(Boleto) private boletoRepo: Repository<Boleto>,
    private cache: ReservaCacheService,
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
    precioUnitario: number;
  }) {
    this.logger.log(`realizarCompra llamado con reservaId=${data.reservaId}, funcionId=${data.funcionId}, asientos=${JSON.stringify(data.asientosIds)}`);

    const reserva = await this.cache.get(data.reservaId);
    this.logger.log(`Cache lookup para ${data.reservaId}: ${reserva ? JSON.stringify(reserva) : 'NULL'}`);

    if (!reserva || reserva.estado !== 'pending_payment') {
      this.logger.error(`Reserva no valida: reservaId=${data.reservaId}, encontrada=${!!reserva}, estado=${reserva?.estado}`);
      throw new BadRequestException('Reserva no valida o expirada');
    }

    this.logger.log(`Reserva encontrada: ${JSON.stringify(reserva)}`);
    const total = data.precioUnitario * data.asientosIds.length;
    this.logger.log(`Total calculado: ${total}`);

    const compra = this.compraRepo.create({
      nitCliente: data.nitCliente,
      nombreCliente: data.nombreCliente,
      direccion: data.direccion,
      estado: 'COMPLETADA',
      total,
    });
    const savedCompra = await this.compraRepo.save(compra);
    this.logger.log(`Compra guardada con id=${savedCompra.id}`);

    try {
      const pagoResult = await this.pagosService.procesarPago(total, 'credito');
      this.logger.log(`Pago procesado: ${JSON.stringify(pagoResult)}`);

      const pago = this.pagoRepo.create({
        idCompra: savedCompra.id,
        estado: pagoResult.aprobado ? 'COMPLETADO' : 'FALLIDO',
        tipoTarjeta: 'credito',
        monto: total,
      });
      await this.pagoRepo.save(pago);
      this.logger.log(`Pago guardado`);

      const boletos: Boleto[] = [];
      for (const asientoId of data.asientosIds) {
        const match = asientoId.match(/^([A-Z])(\d+)$/);
        const numAsiento = match
          ? (match[1].charCodeAt(0) - 65) * 100 + parseInt(match[2])
          : Math.abs(asientoId.split('').reduce((h, c) => ((h << 5) - h) + c.charCodeAt(0), 0));
        const boleto = this.boletoRepo.create({
          idCompra: savedCompra.id,
          idAsiento: numAsiento,
          idSala: Number(data.salaId),
          idFuncion: Number(data.funcionId),
          codigoQR: this.generarQR(savedCompra.id, asientoId),
        });
        boletos.push(await this.boletoRepo.save(boleto));
      }
      this.logger.log(`${boletos.length} boletos creados`);

      await this.publisher.publishPagoConfirmado(data.reservaId);
      this.logger.log(`Evento payment.confirmed publicado`);

      await this.cache.delete(data.reservaId);
      this.logger.log(`Reserva eliminada del cache`);

      return {
        success: true,
        compraId: savedCompra.id,
        boletos: boletos.map((b) => this.mapBoleto(b)),
        mensaje: 'Compra realizada exitosamente',
      };
    } catch (error: any) {
      this.logger.error(`Error en realizarCompra: ${error.message}`, error.stack);
      throw error;
    }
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
      boletos: (compra.boletos || []).map((b) => this.mapBoleto(b)),
    };
  }

  async validarBoleto(codigoQR: string) {
    const boleto = await this.boletoRepo.findOne({ where: { codigoQR } });
    if (!boleto) {
      return { success: false, codigo: 'NO_ENCONTRADO', mensaje: 'Boleto no encontrado', boleto: null };
    }
    if (boleto.usado) {
      return { success: false, codigo: 'YA_USADO', mensaje: 'Boleto ya fue utilizado', boleto: this.mapBoleto(boleto) };
    }

    const result = await this.boletoRepo
      .createQueryBuilder()
      .update(Boleto)
      .set({ usado: true, fechaUso: () => 'CURRENT_TIMESTAMP' })
      .where('codigoQR = :codigoQR AND usado = false', { codigoQR })
      .execute();

    if (result.affected !== 1) {
      return { success: false, codigo: 'YA_USADO', mensaje: 'Boleto ya fue utilizado', boleto: null };
    }

    const actualizado = await this.boletoRepo.findOne({ where: { codigoQR } });
    return { success: true, codigo: 'OK', mensaje: 'Boleto validado exitosamente', boleto: this.mapBoleto(actualizado!) };
  }

  private mapBoleto(b: Boleto) {
    return {
      id: b.id,
      idCompra: b.idCompra,
      idAsiento: b.idAsiento,
      idSala: b.idSala,
      idFuncion: b.idFuncion,
      codigoQR: b.codigoQR,
      usado: b.usado,
      fechaUso: b.fechaUso ? b.fechaUso.toISOString() : '',
    };
  }

  private generarQR(compraId: number, asientoId: string): string {
    const raw = `COMPRA:${compraId}|ASIENTO:${asientoId}|TS:${Date.now()}`;
    return Buffer.from(raw).toString('base64').slice(0, 200);
  }
}
