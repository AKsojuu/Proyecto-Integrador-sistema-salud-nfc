import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Alergia } from '../../alergias/entities/alergia.entity';
import { Paciente } from './paciente.entity';

// Une pacientes con alergias. La clave es la pareja (paciente_id, alergia_id).
@Entity('pacientes_alergias')
export class PacienteAlergia {
  @PrimaryColumn({ name: 'paciente_id', type: 'bigint' })
  pacienteId: string;

  @PrimaryColumn({ name: 'alergia_id', type: 'bigint' })
  alergiaId: string;

  @ManyToOne(() => Paciente, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'paciente_id' })
  paciente: Paciente;

  @ManyToOne(() => Alergia, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'alergia_id' })
  alergia: Alergia;

  @Column({ type: 'varchar', length: 20, default: 'desconocida' })
  severidad: string;

  @Column({
    name: 'reaccion_conocida',
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  reaccionConocida: string | null;

  @Column({
    name: 'fecha_registro',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;
}
