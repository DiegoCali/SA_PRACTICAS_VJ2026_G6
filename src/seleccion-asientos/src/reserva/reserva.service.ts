import { Injectable, ConflictException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Reserva } from './entities/reserva.entity';
import { SelectSeatsDto } from './dto/select-seats.dto';

@Injectable()
export class ReservaService {
  constructor(
    @InjectRepository(Reserva)
    private reservaRepo: Repository<Reserva>,
  ) {}

  async obtenerMapa(salaId: string, funcionId: string) {
    const reservasActivas = await this.reservaRepo.find({
      where: { funcionId, estado: In(['pending_payment', 'confirmed']) },
      select: ['asientos'],
    });

    const asientosReservados = reservasActivas.flatMap(r => r.asientos);

    return {
      salaId,
      funcionId,
      asientos_reservados: asientosReservados,
      mensaje: "Frontend gestiona disposición física",
    };
  }

  async seleccionarYReservar(dto: SelectSeatsDto) {
    const { salaId, usuarioId, funcionId, asientosIds } = dto;

    const reservasExistentes = await this.reservaRepo.find({
      where: { funcionId, estado: In(['pending_payment', 'confirmed']) }
    });

    const asientosYaReservados = reservasExistentes.flatMap(r => r.asientos);
    const asientosConflictivos = asientosIds.filter(a => asientosYaReservados.includes(a));

    if (asientosConflictivos.length > 0) {
      throw new ConflictException({
        message: 'Algunos asientos ya no están disponibles',
        asientosOcupados: asientosConflictivos
      });
    }

    const reserva = this.reservaRepo.create({
      usuarioId,
      funcionId,
      asientos: asientosIds,
      fechaExpiracion: new Date(Date.now() + 10 * 60000),
      estado: 'pending_payment',
    });

    const savedReserva = await this.reservaRepo.save(reserva);

    return {
      success: true,
      reservaId: savedReserva.id,
      salaId,
      usuarioId,
      funcionId,
      asientos: asientosIds,
      expiraEn: savedReserva.fechaExpiracion.toISOString(),
      mensaje: 'Asientos reservados temporalmente por 10 minutos'
    };
  }

  async confirmarReserva(reservaId: string) {
    const reserva = await this.reservaRepo.findOne({
      where: { id: reservaId, estado: 'pending_payment' }
    });

    if (!reserva) return;

    reserva.estado = 'confirmed';
    await this.reservaRepo.save(reserva);
    console.log(`✅ Reserva ${reservaId} confirmada`);
  }

  async cancelarReserva(reservaId: string) {
    const reserva = await this.reservaRepo.findOne({
      where: { id: reservaId, estado: 'pending_payment' }
    });

    if (!reserva) {
      throw new HttpException('Reserva no encontrada', HttpStatus.NOT_FOUND);
    }

    reserva.estado = 'cancelled';
    await this.reservaRepo.save(reserva);

    return { success: true, reservaId, mensaje: 'Reserva cancelada' };
  }

  async obtenerReserva(reservaId: string) {
    const reserva = await this.reservaRepo.findOne({ where: { id: reservaId } });
    if (!reserva) {
      throw new HttpException('Reserva no encontrada', HttpStatus.NOT_FOUND);
    }
    return reserva;
  }

  async marcarAsientoEnUso(funcionId: string, asientoCodigo: string) {
    const reservasConfirmadas = await this.reservaRepo.find({
      where: { funcionId, estado: 'confirmed' },
    });

    const reservaObjetivo = reservasConfirmadas.find(r => r.asientos.includes(asientoCodigo));

    if (!reservaObjetivo) {
      throw new HttpException(
        'Asiento no encontrado en ninguna reserva confirmada de esta función',
        HttpStatus.NOT_FOUND,
      );
    }

    if (!reservaObjetivo.asientosEnUso.includes(asientoCodigo)) {
      reservaObjetivo.asientosEnUso = [...reservaObjetivo.asientosEnUso, asientoCodigo];
      await this.reservaRepo.save(reservaObjetivo);
    }

    return { success: true, mensaje: 'Asiento marcado como en uso' };
  }
}
