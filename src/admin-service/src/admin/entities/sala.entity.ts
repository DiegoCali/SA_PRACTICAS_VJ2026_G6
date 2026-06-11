import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('sala')
export class Sala {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  capacidad: number;

  @Column({ name: 'cine_id' })
  cine_id: number;
}
