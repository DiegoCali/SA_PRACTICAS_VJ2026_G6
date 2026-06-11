import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Sala } from '../../sala/entities/sala.entity';

@Entity('funcion')
export class Funcion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'sala_id' })
  salaId: number;

  @Column({ name: 'pelicula_id' })
  peliculaId: number;

  @Column({ type: 'timestamp' })
  horario: Date;

  @Column({ name: 'asientos_disponibles' })
  asientosDisponibles: number;

  @Column({ default: 55 })
  precio: number;

  @Column({ default: '2D' })
  formato: string;

  @Column({ default: 'ESP' })
  idioma: string;

  @Column({ default: true })
  activa: boolean;

  @ManyToOne(() => Sala, (sala) => sala.funciones)
  @JoinColumn({ name: 'sala_id' })
  sala: Sala;
}
