import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../database/entities/usuario.entity';
import { Rol } from '../database/entities/rol.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Consultorio } from '../database/entities/consultorio.entity';
import { RegistroAcceso } from '../database/entities/registro-acceso.entity';
import { LoginDto } from './dto/login.dto';
import { RegistroDto } from './dto/registro.dto';
import { TurnstileService } from './turnstile.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(RegistroAcceso)
    private readonly registroAccesoRepository: Repository<RegistroAcceso>,
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly turnstileService: TurnstileService,
  ) {}
  //registro de accesos
  private async registrarAcceso(
    correo: string,
    evento: 'ingreso' | 'salida' | 'intento_fallido' | 'bloqueo',
    usuarioId: number | null,
    ip?: string,
    userAgent?: string,
  ) {
    const registro = this.registroAccesoRepository.create({
      usuarioId,
      correoIntentado: correo.trim().toLowerCase().slice(0, 150),
      ip: ip?.slice(0, 45) || null,
      navegador: userAgent?.slice(0, 500) || null,
      evento,
    });
    await this.registroAccesoRepository.save(registro);
  }
  //registro
  async registro(registroDto: RegistroDto) {
    const correo = registroDto.correo.trim().toLowerCase();
    const matricula = registroDto.matricula?.trim() || null;
    const consultorioId = (
      registroDto as RegistroDto & { consultorioId?: number }
    ).consultorioId;
    const correoExistente = await this.usuarioRepository.findOne({
      where: { correo },
    });
    if (correoExistente) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico',
      );
    }
    if (matricula) {
      const matriculaExistente =
        await this.dataSource
          .getRepository(Fisioterapeuta)
          .findOne({
            where: { matricula },
          });
      if (matriculaExistente) {
        throw new ConflictException(
          'Ya existe un fisioterapeuta con esa matrícula profesional',
        );
      }
    }
    const passwordHash = await bcrypt.hash(
      registroDto.password,
      12,
    );
    try {
      const resultado = await this.dataSource.transaction(
        async (manager) => {
          const rolRepository = manager.getRepository(Rol);
          const usuarioRepository = manager.getRepository(Usuario);
          const fisioterapeutaRepository =
            manager.getRepository(Fisioterapeuta);
          const consultorioRepository =
            manager.getRepository(Consultorio);
          const rol = await rolRepository.findOne({
            where: { nombre: 'fisioterapeuta' },
          });
          if (!rol) {
            throw new NotFoundException(
              'No se encontró el rol de fisioterapeuta en la base de datos',
            );
          }
          let consultorioSeleccionado: number | null = null;
          if (consultorioId !== undefined) {
            const consultorio = await consultorioRepository.findOne({
              where: {
                id: consultorioId,
                activo: true,
              },
            });
            if (!consultorio) {
              throw new NotFoundException(
                'El consultorio seleccionado no existe o está inactivo',
              );
            }
            consultorioSeleccionado = consultorio.id;
          }
          const usuario = usuarioRepository.create({
            rolId: rol.id,
            nombre: registroDto.nombre.trim(),
            apellido: registroDto.apellido.trim(),
            correo,
            passwordHash,
            telefono: registroDto.telefono?.trim() || null,
            activo: true,
            intentosFallidos: 0,
          });
          const usuarioGuardado =
            await usuarioRepository.save(usuario);
          const fisioterapeuta =
            fisioterapeutaRepository.create({
              usuarioId: usuarioGuardado.id,
              consultorioId: consultorioSeleccionado,
              especialidad:
                registroDto.especialidad?.trim() || null,
              matricula,
              telefonoProfesional:
                registroDto.telefono?.trim() || null,
              biografia:
                registroDto.biografia?.trim() || null,
              activo: true,
            });
          await fisioterapeutaRepository.save(fisioterapeuta);
          return {
            id: usuarioGuardado.id,
            nombre: usuarioGuardado.nombre,
            apellido: usuarioGuardado.apellido,
            correo: usuarioGuardado.correo,
          };
        },
      );
      return {
        mensaje: 'Registro de fisioterapeuta exitoso',
        usuario: resultado,
      };
    } catch (error: unknown) {
      const errorMySQL = error as {
        code?: string;
        driverError?: { code?: string };
      };
      const codigoError =
        errorMySQL?.driverError?.code || errorMySQL?.code;
      if (codigoError === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'El correo o la matrícula profesional ya están registrados',
        );
      }
      throw error;
    }
  }
  async login(
    loginDto: LoginDto,
    ip?: string,
    userAgent?: string,
  ) {
    const correo = loginDto.correo.trim().toLowerCase();
    const usuario = await this.usuarioRepository.findOne({
      where: { correo },
      relations: {
        rol: true,
      },
    });
    if (!usuario) {
      await this.registrarAcceso(
        correo,
        'intento_fallido',
        null,
        ip,
        userAgent,
      );
      throw new UnauthorizedException(
        'Correo electrónico o contraseña incorrectos',
      );
    }
    if (!usuario.activo) {
      await this.registrarAcceso(
        correo,
        'intento_fallido',
        usuario.id,
        ip,
        userAgent,
      );
      throw new ForbiddenException(
        'Esta cuenta se encuentra desactivada',
      );
    }
    if (usuario.bloqueadoHasta) {
      const fechaBloqueo = new Date(usuario.bloqueadoHasta);
      if (fechaBloqueo.getTime() > Date.now()) {
        await this.registrarAcceso(
          correo,
          'bloqueo',
          usuario.id,
          ip,
          userAgent,
        );
        throw new ForbiddenException(
          `Cuenta bloqueada temporalmente. Intenta nuevamente después de ${fechaBloqueo.toLocaleTimeString()}`,
        );
      }
      usuario.intentosFallidos = 0;
      usuario.bloqueadoHasta = null;

      await this.usuarioRepository.save(usuario);
    }
    if ((usuario.intentosFallidos || 0) >= 2) {
      if (!loginDto.captchaToken) {
        throw new BadRequestException(
          'Debes completar la verificación CAPTCHA',
        );
      }
      const captchaValido =
        await this.turnstileService.verificarToken(
          loginDto.captchaToken,
          ip,
        );
      if (!captchaValido) {
        throw new BadRequestException(
          'La verificación CAPTCHA no es válida. Intenta nuevamente.',
        );
      }
    }
    const passwordValido = await bcrypt.compare(
      loginDto.password,
      usuario.passwordHash,
    );
    if (!passwordValido) {
      usuario.intentosFallidos =
        (usuario.intentosFallidos || 0) + 1;
      if (usuario.intentosFallidos >= 3) {
        usuario.bloqueadoHasta = new Date(
          Date.now() + 15 * 60 * 1000,
        );
        await this.usuarioRepository.save(usuario);
        await this.registrarAcceso(
          correo,
          'intento_fallido',
          usuario.id,
          ip,
          userAgent,
        );
        await this.registrarAcceso(
          correo,
          'bloqueo',
          usuario.id,
          ip,
          userAgent,
        );
        throw new ForbiddenException(
          'Has superado los 3 intentos permitidos. Tu cuenta está bloqueada durante 15 minutos',
        );
      }
      await this.usuarioRepository.save(usuario);
      await this.registrarAcceso(
        correo,
        'intento_fallido',
        usuario.id,
        ip,
        userAgent,
      );
      throw new UnauthorizedException(
        `Correo electrónico o contraseña incorrectos. Intento ${usuario.intentosFallidos} de 3`,
      );
    }
    if (!usuario.rol) {
      throw new ForbiddenException(
        'El usuario no tiene un rol asignado',
      );
    }
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    usuario.ultimoAcceso = new Date();
    await this.usuarioRepository.save(usuario);
    await this.registrarAcceso(
      correo,
      'ingreso',
      usuario.id,
      ip,
      userAgent,
    );
    const payload = {
      sub: usuario.id,
      correo: usuario.correo,
      rolId: usuario.rolId,
      rol: usuario.rol.nombre,
    };
    const access_token = await this.jwtService.signAsync(payload);
    return {
      mensaje: 'Inicio de sesión exitoso',
      access_token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol.nombre,
      },
    };
  }
  async cerrarSesion(
    usuarioId: number,
    correo: string,
    ip?: string,
    userAgent?: string,
  ) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
    });
    if (!usuario) {
      throw new NotFoundException(
        'No se encontró el usuario',
      );
    }
    await this.registrarAcceso(
      correo,
      'salida',
      usuarioId,
      ip,
      userAgent,
    );
    return {
      mensaje: 'Sesión cerrada correctamente',
      usuario: {
        id: usuarioId,
        correo,
      },
      fecha: new Date(),
    };
  }
}
