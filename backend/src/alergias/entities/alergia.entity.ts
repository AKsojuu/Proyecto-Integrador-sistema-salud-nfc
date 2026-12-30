import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('alergias')
export class Alergia {
  @PrimaryGeneratedColumn('identity', {
    name: 'alergia_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 250, nullable: true })
  descripcion: string | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
