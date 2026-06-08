import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cine } from '../../cine/entities/cine.entity';

@Entity('ciudad')
export class Ciudad {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ default: true })
  activa: boolean;

  @OneToMany(() => Cine, (cine) => cine.ciudad)
  cines: Cine[];
}
