import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PacienteTratamiento } from './paciente-tratamiento.entity';
@Entity('tratamientos')
export class Tratamiento {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
  })
  id!: number;

  @Index()
  @Column({
    type: 'varchar',
    length: 150,
  })
  nombre!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  descripcion!: string | null;

  @Column({
    name: 'duracion_minutos',
    type: 'smallint',
    unsigned: true,
    nullable: true,
  })
  duracionMinutos!: number | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  recomendaciones!: string | null;

  @Index()
  @Column({
    type: 'boolean',
    default: true,
  })
  activo!: boolean;

  @DeleteDateColumn({
    name: 'eliminado_en',
    type: 'datetime',
    nullable: true,
  })
  eliminadoEn!: Date | null;

  @CreateDateColumn({
    name: 'creado_en',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  creadoEn!: Date;

  @UpdateDateColumn({
    name: 'actualizado_en',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  actualizadoEn!: Date;

  @OneToMany(
    () => PacienteTratamiento,
    (pacienteTratamiento) => pacienteTratamiento.tratamiento,
  )
  pacientesTratamientos!: PacienteTratamiento[];
}