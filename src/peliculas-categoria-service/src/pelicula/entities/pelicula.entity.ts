import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('pelicula')
export class Pelicula {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  sinopsis: string;

  @Column({ length: 20 })
  categoria: string;

  @Column({ length: 50, nullable: true })
  genero: string;

  @Column({ type: 'int', nullable: true })
  duracion: number;

  @Column({ name: 'poster_url', length: 500, nullable: true })
  posterUrl: string;

  @Column({ name: 'fecha_estreno', type: 'date', nullable: true })
  fechaEstreno: string;

  @Column({ default: true })
  activa: boolean;
}
