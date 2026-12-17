import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../../database/entities/usuario.entity';

interface JwtPayload {
  sub: number;
  correo: string;
  rolId: number;
  rol: string;
}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtPayload) {
    const usuario = await this.usuarioRepository.findOne({
      where: {
        id: payload.sub,
        activo: true,
      },
      relations: {
        rol: true,
      },
    });

    if (!usuario) {
      throw new UnauthorizedException(
        'El usuario no existe o su cuenta está deshabilitada',
      );
    }

    if (!usuario.rol) {
      throw new UnauthorizedException(
        'El usuario no tiene un rol asignado',
      );
    }
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rolId: usuario.rolId,
      rol: usuario.rol.nombre,
    };
  }
}