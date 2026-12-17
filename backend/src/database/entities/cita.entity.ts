import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Paciente } from './paciente.entity';
@Entity('citas')
@Index(['fisioterapeutaId', 'fechaHoraInicio'])
export class Cita {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'paciente_id', type: 'int', unsigned: true })
  pacienteId!: number;

  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;

  @Column({ name: 'fecha_hora_inicio', type: 'datetime' })
  fechaHoraInicio!: Date;

  @Column({ name: 'fecha_hora_fin', type: 'datetime' })
  fechaHoraFin!: Date;

  @Column({
    type: 'enum',
    enum: [
      'pendiente',
      'confirmada',
      'completada',
      'cancelada',
      'no_asistio',
    ],
    default: 'pendiente',
  })
  estado!:
    | 'pendiente'
    | 'confirmada'
    | 'completada'
    | 'cancelada'
    | 'no_asistio';

  @Column({ type: 'varchar', length: 255, nullable: true })
  motivo!: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones!: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamp' })
  actualizadoEn!: Date;

  @ManyToOne(() => Paciente)
  @JoinColumn([
    {
      name: 'paciente_id',
      referencedColumnName: 'id',
    },
    {
      name: 'fisioterapeuta_id',
      referencedColumnName: 'fisioterapeutaId',
    },
  ])
  paciente!: Paciente;
}