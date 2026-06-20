import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('reservas')
export class Reserva {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'varchar' })
  usuarioId: string;  // ID de otro microservicio

  @Column({ name: 'funcion_id', type: 'varchar' })
  funcionId: string;  // ID de otro microservicio

  @Column({ type: 'jsonb' })
  asientos: string[];  // IDs de asientos (A1, A2, etc.)

  @CreateDateColumn({ name: 'fecha_creacion' })
  fechaCreacion: Date;

  @Column({ name: 'fecha_expiracion' })
  fechaExpiracion: Date;

  @Column({ type: 'varchar', default: 'pending_payment' })
  estado: string; // 'pending_payment', 'confirmed', 'cancelled', 'expired'

  @Column({ name: 'asientos_en_uso', type: 'jsonb', default: () => "'[]'" })
  asientosEnUso: string[]; // códigos de asiento ya validados en taquilla
}
