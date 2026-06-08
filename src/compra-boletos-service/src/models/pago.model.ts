import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('pago')
export class Pago {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    idCompra: number;

    @Column({ length: 10 })
    estado: string;

    @Column({ length: 20 })
    tipoTarjeta: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    monto: number;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    fecha: Date;
}
