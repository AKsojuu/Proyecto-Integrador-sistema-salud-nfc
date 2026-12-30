import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TarjetaNfc } from '../../tarjetas/entities/tarjeta-nfc.entity';

export enum ResultadoLectura {
  AUTORIZADA = 'autorizada',
  DENEGADA = 'denegada',
  BLOQUEADA = 'bloqueada',
  NO_ENCONTRADA = 'no_encontrada',
}

export enum MedioLectura {
  NFC = 'nfc',
  QR = 'qr',
  ENLACE = 'enlace',
}

export enum EstadoAviso {
  PENDIENTE = 'pendiente',
  ENVIADO = 'enviado',
  FALLIDO = 'fallido',
  NO_APLICA = 'no_aplica',
}

// Bitácora: una fila por cada lectura de una tarjeta.
@Entity('lecturas_nfc')
export class LecturaNfc {
  @PrimaryGeneratedColumn('identity', {
    name: 'lectura_nfc_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  // Solo queda vacía cuando el token no existe
  @ManyToOne(() => TarjetaNfc, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tarjeta_nfc_id' })
  tarjeta: TarjetaNfc | null;

  // Centro y usuario se llenarán cuando exista el inicio de sesión (etapa 3).
  // Ahí se cambian por relaciones con sus entidades.
  @Column({ name: 'centro_salud_id', type: 'bigint', nullable: true })
  centroSaludId: string | null;

  @Column({ name: 'usuario_id', type: 'bigint', nullable: true })
  usuarioId: string | null;

  @Column({
    name: 'fecha_lectura',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaLectura: Date;

  @Column({ type: 'varchar', length: 20 })
  resultado: ResultadoLectura;

  @Column({ name: 'direccion_ip', type: 'inet', nullable: true })
  direccionIp: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  observacion: string | null;

  @Column({ type: 'varchar', length: 10, default: MedioLectura.ENLACE })
  medio: MedioLectura;

  @Column({ type: 'boolean', default: false })
  sospechosa: boolean;

  @Column({
    name: 'aviso_estado',
    type: 'varchar',
    length: 20,
    default: EstadoAviso.PENDIENTE,
  })
  avisoEstado: EstadoAviso;

  @Column({ name: 'aviso_fecha', type: 'timestamptz', nullable: true })
  avisoFecha: Date | null;
}
