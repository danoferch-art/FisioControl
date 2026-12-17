import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Paciente } from './paciente.entity';

@Entity('evaluaciones')
@Index(['id', 'fisioterapeutaId'], { unique: true })
export class Evaluacion {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'paciente_id', type: 'int', unsigned: true })
  pacienteId!: number;

  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;

  @Column({
    name: 'fecha_evaluacion',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaEvaluacion!: Date;

  @Column({ name: 'motivo_consulta', type: 'text', nullable: true })
  motivoConsulta!: string | null;

  @Column({ type: 'text', nullable: true })
  diagnostico!: string | null;

  @Column({ name: 'evaluacion_fisica', type: 'text', nullable: true })
  evaluacionFisica!: string | null;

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