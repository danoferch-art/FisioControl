import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Usuario } from './usuario.entity';
import { Consultorio } from './consultorio.entity';
@Entity('fisioterapeutas')
export class Fisioterapeuta {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'usuario_id', type: 'int', unsigned: true, unique: true })
  usuarioId!: number;

  @Column({
    name: 'consultorio_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  consultorioId!: number | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  especialidad!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true, unique: true })
  matricula!: string | null;

  @Column({ name: 'telefono_profesional', type: 'varchar', length: 30, nullable: true })
  telefonoProfesional!: string | null;

  @Column({ type: 'text', nullable: true })
  biografia!: string | null;
  @Column({ type: 'varchar', length: 100, nullable: true })
  experiencia!: string | null;
  @Column({ type: 'text', nullable: true })
  formacion!: string | null;
  @Column({ type: 'boolean', default: true })
  activo!: boolean;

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

  @OneToOne(() => Usuario, {
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'usuario_id', referencedColumnName: 'id' })
  usuario!: Usuario;

  @ManyToOne(
    () => Consultorio,
    (consultorio) => consultorio.fisioterapeutas,
    {
      nullable: true,
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'consultorio_id', referencedColumnName: 'id' })
  consultorio!: Consultorio | null;
}