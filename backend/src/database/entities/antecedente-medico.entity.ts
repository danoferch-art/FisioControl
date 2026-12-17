import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Paciente } from './paciente.entity';
@Entity('antecedentes_medicos')
export class AntecedenteMedico {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'paciente_id', type: 'int', unsigned: true })
  pacienteId!: number;

  @Column({ type: 'varchar', length: 80, nullable: true })
  tipo!: string | null;

  @Column({ type: 'text' })
  descripcion!: string;

  @Column({
    name: 'fecha_registro',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro!: Date;

  @DeleteDateColumn({
    name: 'eliminado_en',
    type: 'datetime',
    nullable: true,
  })
  eliminadoEn!: Date | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @ManyToOne(() => Paciente)
  @JoinColumn({
    name: 'paciente_id',
    referencedColumnName: 'id',
  })
  paciente!: Paciente;
}