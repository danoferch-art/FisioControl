import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';
@Entity('configuraciones')
export class Configuracion {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  clave!: string;

  @Column({ type: 'text', nullable: true })
  valor!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion!: string | null;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamp' })
  actualizadoEn!: Date;
}