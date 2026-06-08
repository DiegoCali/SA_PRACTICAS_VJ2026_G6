import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('boleto')
export class Boleto {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    idCompra: number;

    @Column({ type: 'integer' })
    idAsiento: number;

    @Column({ type: 'integer' })
    idSala: number;

    @Column({ type: 'integer' })
    idFuncion: number;
    
    @Column({ type: 'varchar', length: 500 })
    codigoQR: string;
}
