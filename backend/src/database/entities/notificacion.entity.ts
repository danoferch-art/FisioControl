import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Fisioterapeuta } from './fisioterapeuta.entity';
import { Cita } from './cita.entity';

@Entity('notificaciones')
export class Notificacion {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'fisioterapeuta_id', type: 'int', unsigned: true })
  fisioterapeutaId!: number;

  @Column({ name: 'cita_id', type: 'int', unsigned: true })
  citaId!: number;

  @Column({ type: 'varchar', length: 150 })
  titulo!: string;

  @Column({ type: 'text' })
  mensaje!: string;

  @Column({ type: 'boolean', default: false })
  leida!: boolean;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @Column({ name: 'leida_en', type: 'datetime', nullable: true })
  leidaEn!: Date | null;

  @ManyToOne(() => Fisioterapeuta, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'fisioterapeuta_id', referencedColumnName: 'id' })
  fisioterapeuta!: Fisioterapeuta;

  @ManyToOne(() => Cita, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cita_id', referencedColumnName: 'id' })
  cita!: Cita;
}