import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medicamento } from '../../medicamentos/entities/medicamento.entity';
import { Paciente } from './paciente.entity';

// Medicamentos que toma cada paciente, con su dosis y fechas.
@Entity('pacientes_medicamentos')
export class PacienteMedicamento {
  @PrimaryGeneratedColumn('identity', {
    name: 'paciente_medicamento_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @ManyToOne(() => Paciente, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'paciente_id' })
  paciente: Paciente;

  @ManyToOne(() => Medicamento, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'medicamento_id' })
  medicamento: Medicamento;

  @Column({ type: 'varchar', length: 100 })
  dosis: string;

  @Column({ type: 'varchar', length: 100 })
  frecuencia: string;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  indicaciones: string | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
