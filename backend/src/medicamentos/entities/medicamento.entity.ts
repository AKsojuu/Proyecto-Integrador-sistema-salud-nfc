import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('medicamentos')
export class Medicamento {
  @PrimaryGeneratedColumn('identity', {
    name: 'medicamento_id',
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ name: 'nombre_generico', type: 'varchar', length: 150 })
  nombreGenerico: string;

  @Column({ type: 'varchar', length: 100 })
  presentacion: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  concentracion: string | null;

  @Column({
    name: 'via_administracion',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  viaAdministracion: string | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
