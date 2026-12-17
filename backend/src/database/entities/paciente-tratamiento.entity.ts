import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Paciente } from './paciente.entity';
import { Tratamiento } from './tratamiento.entity';

@Entity('paciente_tratamientos')
export class PacienteTratamiento {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'paciente_id', type: 'int', unsigned: true })
  pacienteId!: number;

  @Column({ name: 'tratamiento_id', type: 'int', unsigned: true })
  tratamientoId!: number;

  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio!: string;

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin!: string | null;

  @Column({
    type: 'enum',
    enum: ['planificado', 'en_curso', 'finalizado', 'suspendido'],
    default: 'planificado',
  })
  estado!: 'planificado' | 'en_curso' | 'finalizado' | 'suspendido';

  @Column({ type: 'text', nullable: true })
  objetivos!: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones!: string | null;

  @DeleteDateColumn({
    name: 'eliminado_en',
    type: 'datetime',
    nullable: true,
  })
  eliminadoEn!: Date | null;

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

  @ManyToOne(() => Tratamiento)
  @JoinColumn({
    name: 'tratamiento_id',
    referencedColumnName: 'id',
  })
  tratamiento!: Tratamiento;
}