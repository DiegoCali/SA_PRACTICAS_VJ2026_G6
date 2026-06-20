import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('boleto')
export class Boleto {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'public_id', type: 'varchar', length: 36, nullable: true, unique: true })
    publicId?: string | null;

    @Column({ name: 'idcompra' })
    idCompra: number;

    @Column({ name: 'idasiento', type: 'integer' })
    idAsiento: number;

    @Column({ name: 'idsala', type: 'integer' })
    idSala: number;

    @Column({ name: 'idfuncion', type: 'integer' })
    idFuncion: number;

    @Column({ name: 'codigoqr', type: 'varchar', length: 500 })
    codigoQR: string;

    @Column({ name: 'usado', type: 'boolean', default: false })
    usado: boolean;

    @Column({ name: 'fecha_uso', type: 'timestamp', nullable: true })
    fechaUso: Date | null;
}
