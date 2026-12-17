import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Usuario } from './usuario.entity';
@Entity('preferencias_usuario')
export class PreferenciaUsuario {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({
    name: 'usuario_id',
    type: 'int',
    unsigned: true,
    unique: true,
  })
  usuarioId!: number;

  @Column({ type: 'varchar', length: 10, default: 'es' })
  idioma!: string;

  @Column({
    name: 'formato_fecha',
    type: 'varchar',
    length: 20,
    default: 'DD/MM/AAAA',
  })
  formatoFecha!: string;

  @Column({
    name: 'formato_hora',
    type: 'varchar',
    length: 20,
    default: '24 horas',
  })
  formatoHora!: string;

  @Column({
    name: 'zona_horaria',
    type: 'varchar',
    length: 100,
    default: 'America/La_Paz',
  })
  zonaHoraria!: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'claro',
  })
  tema!: string;

  @Column({
    name: 'notificaciones_citas',
    type: 'boolean',
    default: true,
  })
  notificacionesCitas!: boolean;

  @Column({
    name: 'notificaciones_recordatorios',
    type: 'boolean',
    default: true,
  })
  notificacionesRecordatorios!: boolean;

  @Column({
    name: 'notificaciones_tratamientos',
    type: 'boolean',
    default: false,
  })
  notificacionesTratamientos!: boolean;

  @OneToOne(() => Usuario, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'usuario_id', referencedColumnName: 'id' })
  usuario!: Usuario;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamp' })
  actualizadoEn!: Date;
}