import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Paciente } from '../../pacientes/entities/paciente.entity';

export enum EstadoTarjeta {
  ACTIVA = 'activa',
  BLOQUEADA = 'bloqueada',
  VENCIDA = 'vencida',
  ANULADA = 'anulada',
}

@Entity('tarjetas_nfc')
export class TarjetaNfc {
  @PrimaryGeneratedColumn('identity', {
    name: 'tarjeta_nfc_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @ManyToOne(() => Paciente, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'paciente_id' })
  paciente: Paciente;

  // Número de fábrica del chip. Vacío mientras no haya tarjeta física.
  @Column({ type: 'varchar', length: 80, unique: true, nullable: true })
  uid: string | null;

  // Lo único que viaja en la tarjeta o en el QR
  @Column({
    name: 'token_publico',
    type: 'varchar',
    length: 120,
    unique: true,
  })
  tokenPublico: string;

  @Column({ type: 'varchar', length: 20, default: EstadoTarjeta.ACTIVA })
  estado: EstadoTarjeta;

  @Column({
    name: 'fecha_emision',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaEmision: Date;

  @Column({ name: 'fecha_vencimiento', type: 'timestamptz', nullable: true })
  fechaVencimiento: Date | null;

  @Column({ name: 'fecha_bloqueo', type: 'timestamptz', nullable: true })
  fechaBloqueo: Date | null;

  @Column({
    name: 'motivo_bloqueo',
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  motivoBloqueo: string | null;

  @Column({ name: 'lecturas_sospechosas', type: 'smallint', default: 0 })
  lecturasSospechosas: number;

  @Column({
    name: 'fecha_ultima_sospecha',
    type: 'timestamptz',
    nullable: true,
  })
  fechaUltimaSospecha: Date | null;
}
