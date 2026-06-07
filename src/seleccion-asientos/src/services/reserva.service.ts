import { Injectable, ConflictException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from '../entities/reserva.entity';
import { SelectSeatsDto } from '../dto/select-seats.dto';

@Injectable()
export class ReservaService {
  constructor(
    @InjectRepository(Reserva)
    private reservaRepo: Repository<Reserva>,
  ) {}

  // El mapa de asientos lo maneja el frontend
  // Este método solo verifica disponibilidad de reservas activas
  async obtenerMapa(salaId: string, funcionId: string) {
    // Obtener reservas activas para esta función
    const reservasActivas = await this.reservaRepo.find({
      where: {
        funcionId: funcionId,
        estado: 'pending_payment'
      },
      select: ['asientos']
    });

    // Extraer todos los asientos reservados actualmente
    const asientosReservados = reservasActivas.flatMap(r => r.asientos);
    
    return {
      salaId: salaId,
      funcionId: funcionId,
      asientosReservados: asientosReservados,
      mensaje: "El frontend debe gestionar la disposición física de los asientos"
    };
  }

  async seleccionarYReservar(dto: SelectSeatsDto) {
    const { salaId, usuarioId, funcionId, asientosIds } = dto;
    
    console.log(`Procesando reserva - Sala: ${salaId}, Usuario: ${usuarioId}, Función: ${funcionId}`);
    console.log(`Asientos solicitados: ${asientosIds.join(', ')}`);

    // Verificar si algún asiento ya está reservado
    const reservasExistentes = await this.reservaRepo.find({
      where: {
        funcionId: funcionId,
        estado: 'pending_payment'
      }
    });

    const asientosYaReservados = reservasExistentes.flatMap(r => r.asientos);
    const asientosConflictivos = asientosIds.filter(a => asientosYaReservados.includes(a));

    if (asientosConflictivos.length > 0) {
      throw new ConflictException({
        message: 'Algunos asientos ya no están disponibles',
        asientosOcupados: asientosConflictivos
      });
    }

    // Crear la reserva
    const reserva = this.reservaRepo.create({
      usuarioId: usuarioId,
      funcionId: funcionId,
      asientos: asientosIds,
      fechaExpiracion: new Date(Date.now() + 10 * 60000), // 10 minutos
      estado: 'pending_payment',
    });

    const savedReserva = await this.reservaRepo.save(reserva);

    return {
      success: true,
      reservaId: savedReserva.id,
      salaId: salaId,
      usuarioId: usuarioId,
      funcionId: funcionId,
      asientos: asientosIds,
      expiraEn: savedReserva.fechaExpiracion,
      mensaje: 'Asientos reservados temporalmente por 10 minutos'
    };
  }

  async cancelarReserva(reservaId: string) {
    const reserva = await this.reservaRepo.findOne({
      where: { id: reservaId, estado: 'pending_payment' }
    });

    if (!reserva) {
      throw new HttpException('Reserva no encontrada o ya expirada', HttpStatus.NOT_FOUND);
    }

    reserva.estado = 'cancelled';
    await this.reservaRepo.save(reserva);

    return {
      success: true,
      reservaId: reservaId,
      mensaje: 'Reserva cancelada exitosamente'
    };
  }

  async obtenerReserva(reservaId: string) {
    const reserva = await this.reservaRepo.findOne({
      where: { id: reservaId }
    });

    if (!reserva) {
      throw new HttpException('Reserva no encontrada', HttpStatus.NOT_FOUND);
    }

    return reserva;
  }
}