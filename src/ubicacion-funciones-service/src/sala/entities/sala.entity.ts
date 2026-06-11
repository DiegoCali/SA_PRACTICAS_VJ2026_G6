import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cine } from '../../cine/entities/cine.entity';
import { Funcion } from '../../funcion/entities/funcion.entity';

@Entity('sala')
export class Sala {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  nombre: string;

  @Column()
  capacidad: number;

  @Column({ default: 8 })
  filas: number;

  @Column({ name: 'asientos_por_fila', default: 12 })
  asientosPorFila: number;

  @Column({ name: 'cine_id' })
  cineId: number;

  @ManyToOne(() => Cine, (cine) => cine.salas)
  @JoinColumn({ name: 'cine_id' })
  cine: Cine;

  @OneToMany(() => Funcion, (funcion) => funcion.sala)
  funciones: Funcion[];
}
