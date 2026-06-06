import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ciudad } from '../../ciudad/entities/ciudad.entity';
import { Sala } from '../../sala/entities/sala.entity';

@Entity('cine')
export class Cine {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nombre: string;

  @Column('text')
  direccion: string;

  @Column({ name: 'ciudad_id' })
  ciudadId: number;

  @Column({ default: true })
  activo: boolean;

  @ManyToOne(() => Ciudad, (ciudad) => ciudad.cines)
  @JoinColumn({ name: 'ciudad_id' })
  ciudad: Ciudad;

  @OneToMany(() => Sala, (sala) => sala.cine)
  salas: Sala[];
}
