import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Persona } from '../../personas/entities/persona.entity';

export enum NivelPrivacidad {
  PRIVADO = 'privado',
  EMERGENCIA_ABIERTA = 'emergencia_abierta',
}

@Entity('pacientes')
export class Paciente {
  @PrimaryGeneratedColumn('identity', {
    name: 'paciente_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @OneToOne(() => Persona, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'persona_id' })
  persona: Persona;

  @Column({
    name: 'numero_historia',
    type: 'varchar',
    length: 30,
    unique: true,
  })
  numeroHistoria: string;

  @Column({
    name: 'grupo_sanguineo',
    type: 'varchar',
    length: 3,
    nullable: true,
  })
  grupoSanguineo: string | null;

  @Column({
    name: 'contacto_emergencia_nombre',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  contactoEmergenciaNombre: string | null;

  @Column({
    name: 'contacto_emergencia_telefono',
    type: 'varchar',
    length: 25,
    nullable: true,
  })
  contactoEmergenciaTelefono: string | null;

  @Column({
    name: 'fecha_alta',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaAlta: Date;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({
    name: 'nivel_privacidad',
    type: 'varchar',
    length: 20,
    default: NivelPrivacidad.PRIVADO,
  })
  nivelPrivacidad: NivelPrivacidad;

  // Persona adulta que maneja la cuenta de un menor
  @ManyToOne(() => Persona, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tutor_persona_id' })
  tutor: Persona | null;

  @Column({
    name: 'tutor_parentesco',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  tutorParentesco: string | null;

  @Column({ name: 'ediciones_periodo', type: 'smallint', default: 0 })
  edicionesPeriodo: number;

  @Column({
    name: 'inicio_periodo_ediciones',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  inicioPeriodoEdiciones: Date;
}
