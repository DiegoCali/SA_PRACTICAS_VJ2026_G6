import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('funcion')
export class Funcion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'sala_id' })
  sala_id: number;

  @Column({ name: 'pelicula_id' })
  pelicula_id: number;

  @Column('timestamp')
  horario: Date;

  @Column({ name: 'asientos_disponibles' })
  asientos_disponibles: number;

  @Column({ default: 55 })
  precio: number;

  @Column({ default: '2D' })
  formato: string;

  @Column({ default: 'ESP' })
  idioma: string;

  @Column({ default: true })
  activa: boolean;
}
