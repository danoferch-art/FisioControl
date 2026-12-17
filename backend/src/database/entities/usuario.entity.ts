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
import { Rol } from './rol.entity';
@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'rol_id', type: 'int', unsigned: true })
  rolId!: number;

  @Column({ type: 'varchar', length: 100 })
  nombre!: string;

  @Column({ type: 'varchar', length: 100 })
  apellido!: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  correo!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono!: string | null;
  @Column({
  name: 'fecha_nacimiento',
  type: 'date',
  nullable: true,
  })
  fechaNacimiento!: string | null;
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  direccion!: string | null;
  @Column({ type: 'boolean', default: true })
  activo!: boolean;

  @Column({
    name: 'intentos_fallidos',
    type: 'tinyint',
    unsigned: true,
    default: 0,
  })
  intentosFallidos!: number;

  @Column({ name: 'bloqueado_hasta', type: 'datetime', nullable: true })
  bloqueadoHasta!: Date | null;

  @Column({ name: 'ultimo_acceso', type: 'datetime', nullable: true })
  ultimoAcceso!: Date | null;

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

  @ManyToOne(() => Rol, (rol) => rol.usuarios, {
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'rol_id', referencedColumnName: 'id' })
  rol!: Rol;
}