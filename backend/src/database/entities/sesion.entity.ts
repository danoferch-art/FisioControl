import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { PacienteTratamiento } from './paciente-tratamiento.entity';
import { Cita } from './cita.entity';
@Entity('sesiones')
@Index(['pacienteTratamientoId', 'pacienteId', 'fisioterapeutaId'])
@Index(['citaId', 'pacienteId', 'fisioterapeutaId'])
export class Sesion {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;
  @Column({
    name: 'paciente_tratamiento_id',
    type: 'int',
    unsigned: true,
  })
  pacienteTratamientoId!: number;
  @Column({ name: 'paciente_id', type: 'int', unsigned: true })
  pacienteId!: number;
  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;
  @Column({ name: 'cita_id', type: 'int', unsigned: true, nullable: true })
  citaId!: number | null;
  @Column({
    name: 'fecha_sesion',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaSesion!: Date;
  @Column({
    name: 'numero_sesion',
    type: 'smallint',
    unsigned: true,
    nullable: true,
  })
  numeroSesion!: number | null;

  @Column({ type: 'text', nullable: true })
  procedimientos!: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones!: string | null;

  @Column({ type: 'text', nullable: true })
  evolucion!: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @ManyToOne(() => PacienteTratamiento)
  @JoinColumn([
    {
      name: 'paciente_tratamiento_id',
      referencedColumnName: 'id',
    },
    {
      name: 'paciente_id',
      referencedColumnName: 'pacienteId',
    },
    {
      name: 'fisioterapeuta_id',
      referencedColumnName: 'fisioterapeutaId',
    },
  ])
  pacienteTratamiento!: PacienteTratamiento;
  @ManyToOne(() => Cita, { nullable: true })
  @JoinColumn([
    {
      name: 'cita_id',
      referencedColumnName: 'id',
    },
    {
      name: 'paciente_id',
      referencedColumnName: 'pacienteId',
    },
    {
      name: 'fisioterapeuta_id',
      referencedColumnName: 'fisioterapeutaId',
    },
  ])
  cita!: Cita | null;
}