import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Los id son bigint en PostgreSQL y llegan a TypeScript como texto (string).
@Entity('personas')
export class Persona {
  @PrimaryGeneratedColumn('identity', {
    name: 'persona_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  identificacion: string;

  @Column({ type: 'varchar', length: 100 })
  nombres: string;

  @Column({ type: 'varchar', length: 100 })
  apellidos: string;

  @Column({ name: 'fecha_nacimiento', type: 'date', nullable: true })
  fechaNacimiento: string | null;

  @Column({ type: 'char', length: 1, nullable: true })
  sexo: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  telefono: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  correo: string | null;

  @Column({ type: 'varchar', length: 250, nullable: true })
  direccion: string | null;

  @Column({
    name: 'fecha_registro',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
