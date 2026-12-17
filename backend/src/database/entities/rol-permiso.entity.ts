import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Rol } from './rol.entity';
import { Permiso } from './permiso.entity';
@Entity('rol_permisos')
export class RolPermiso {
  @PrimaryColumn({ name: 'rol_id', type: 'int', unsigned: true })
  rolId: number;

  @PrimaryColumn({ name: 'permiso_id', type: 'int', unsigned: true })
  permisoId: number;

  @ManyToOne(() => Rol, (rol) => rol.rolPermisos, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'rol_id', referencedColumnName: 'id' })
  rol: Rol;

  @ManyToOne(() => Permiso, (permiso) => permiso.rolPermisos, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'permiso_id', referencedColumnName: 'id' })
  permiso: Permiso;
}