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
import { Fisioterapeuta } from './fisioterapeuta.entity';
@Entity('pacientes')
@Index(['id', 'fisioterapeutaId'], { unique: true })
export class Paciente {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;

  @Column({ type: 'varchar', length: 100 })
  nombres!: string;

  @Column({ type: 'varchar', length: 100 })
  apellidos!: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  ci!: string;

  @Column({ type: 'boolean', default: true })
  activo!: boolean;

  @Column({ name: 'fecha_nacimiento', type: 'date', nullable: true })
  fechaNacimiento!: string | null;

  @Column({
    type: 'enum',
    enum: ['masculino', 'femenino', 'otro', 'no_especificado'],
    default: 'no_especificado',
  })
  sexo!: 'masculino' | 'femenino' | 'otro' | 'no_especificado';

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono!: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  correo!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  direccion!: string | null;

  @Column({
    name: 'contacto_emergencia',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  contactoEmergencia!: string | null;

  @Column({
    name: 'telefono_emergencia',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  telefonoEmergencia!: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones!: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamp' })
  actualizadoEn!: Date;

  @ManyToOne(() => Fisioterapeuta)
  @JoinColumn({
    name: 'fisioterapeuta_id',
    referencedColumnName: 'id',
  })
  fisioterapeuta!: Fisioterapeuta;
}