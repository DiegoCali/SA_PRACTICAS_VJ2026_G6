import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Boleto } from './boleto.model';

@Entity('compra')
export class Compra {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'nitcliente', length: 20 })
    nitCliente: string;
  
    @Column({ name: 'nombrecliente', length: 100 })
    nombreCliente: string;
      
    @Column({ length: 200 })
    direccion: string;
    
    @Column({ length: 10 })
    estado: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    total: number;

    @Column({ name: 'fecha', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    fechaCompra: Date;

    @OneToMany(() => Boleto, (boleto) => boleto.idCompra)
    boletos: Boleto[];
}

