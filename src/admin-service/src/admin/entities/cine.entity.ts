import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

@Entity('cine')
export class Cine {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column('text')
  direccion: string;

  @Column({ name: 'ciudad_id' })
  ciudad_id: number;

  @Column({ default: true })
  activo: boolean;
}
