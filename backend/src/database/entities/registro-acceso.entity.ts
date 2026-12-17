import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Usuario } from './usuario.entity';
@Entity('registros_acceso')
export class RegistroAcceso {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'usuario_id', type: 'int', unsigned: true, nullable: true })
  usuarioId!: number | null;

  @Column({ name: 'correo_intentado', type: 'varchar', length: 150 })
  correoIntentado!: string;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ip!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  navegador!: string | null;

  @Column({
    type: 'enum',
    enum: ['ingreso', 'salida', 'intento_fallido', 'bloqueo'],
  })
  evento!: 'ingreso' | 'salida' | 'intento_fallido' | 'bloqueo';

  @CreateDateColumn({
    name: 'fecha_hora',
    type: 'datetime',
  })
  fechaHora!: Date;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'usuario_id',
    referencedColumnName: 'id',
  })
  usuario!: Usuario | null;
}