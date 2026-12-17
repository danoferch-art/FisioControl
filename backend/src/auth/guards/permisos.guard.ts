import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PERMISOS_KEY } from '../decorators/requiere-permisos.decorator';
import { Usuario } from '../../database/entities/usuario.entity';
import { RolPermiso } from '../../database/entities/rol-permiso.entity';
@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(RolPermiso)
    private readonly rolPermisoRepository: Repository<RolPermiso>,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permisosRequeridos = this.reflector.getAllAndOverride<string[]>(
      PERMISOS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!permisosRequeridos || permisosRequeridos.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const usuarioAutenticado = request.user;
    if (!usuarioAutenticado?.id) {
      throw new ForbiddenException('Usuario no autenticado.');
    }
    const usuario = await this.usuarioRepository.findOne({
      where: {
        id: usuarioAutenticado.id,
      },
      relations: {
        rol: true,
      },
    });
    if (!usuario || !usuario.rol || !usuario.activo) {
      throw new ForbiddenException(
        'Usuario inactivo o sin un rol válido.',
      );
    }
    const permisos = await this.rolPermisoRepository.find({
      where: {
        rolId: usuario.rolId,
      },
      relations: {
        permiso: true,
      },
    });
    const nombresPermisos = permisos.map(
      (rolPermiso) => rolPermiso.permiso.nombre,
    );
    const tienePermisos = permisosRequeridos.every(
      (permiso) => nombresPermisos.includes(permiso),
    );
    if (!tienePermisos) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción.',
      );
    }
    return true;
  }
}