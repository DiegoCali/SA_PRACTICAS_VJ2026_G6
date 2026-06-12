import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('sala')
export class Sala {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  capacidad: number;

  @Column({ default: 8 })
  filas: number;

  @Column({ name: 'asientos_por_fila', default: 12 })
  asientos_por_fila: number;

  @Column({ name: 'cine_id' })
  cine_id: number;
}
