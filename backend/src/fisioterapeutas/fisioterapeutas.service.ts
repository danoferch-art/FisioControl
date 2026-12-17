import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Consultorio } from '../database/entities/consultorio.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { ActualizarFisioterapeutaDto } from './dto/actualizar-fisioterapeuta.dto';
@Injectable()
export class FisioterapeutasService {
  constructor(
    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,

    @InjectRepository(Consultorio)
    private readonly consultorioRepository: Repository<Consultorio>,

    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  private async buscarPorUsuario(usuarioId: number): Promise<Fisioterapeuta> {
    const fisioterapeuta = await this.fisioterapeutaRepository.findOne({
      where: { usuarioId },
      relations: {
        usuario: true,
        consultorio: true,
      },
    });
    if (!fisioterapeuta) {
      throw new NotFoundException(
        'No se encontró un perfil de fisioterapeuta asociado a tu cuenta.',
      );
    }
    return fisioterapeuta;
  }

  async obtenerPerfil(usuarioId: number) {
    const fisioterapeuta = await this.buscarPorUsuario(usuarioId);
    const usuario = fisioterapeuta.usuario;
    const consultorio = fisioterapeuta.consultorio;
    return {
      id: fisioterapeuta.id,
      usuarioId: fisioterapeuta.usuarioId,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        telefono: usuario.telefono,
        fechaNacimiento: usuario.fechaNacimiento,
        direccion: usuario.direccion,
      },
      especialidad: fisioterapeuta.especialidad,
      matricula: fisioterapeuta.matricula,
      telefonoProfesional: fisioterapeuta.telefonoProfesional,
      biografia: fisioterapeuta.biografia,
      experiencia: fisioterapeuta.experiencia,
      formacion: fisioterapeuta.formacion,
      activo: fisioterapeuta.activo,
      consultorio: consultorio
        ? {
            id: consultorio.id,
            nombre: consultorio.nombre,
            direccion: consultorio.direccion,
            telefono: consultorio.telefono,
            correo: consultorio.correo,
          }
        : null,
      creadoEn: fisioterapeuta.creadoEn,
      actualizadoEn: fisioterapeuta.actualizadoEn,
    };
  }

  async actualizarPerfil(
    usuarioId: number,
    dto: ActualizarFisioterapeutaDto,
  ) {
    const fisioterapeuta = await this.buscarPorUsuario(usuarioId);
    const usuario = fisioterapeuta.usuario;
    if (dto.nombre !== undefined) {
      if (dto.nombre === null || !dto.nombre.trim()) {
        throw new BadRequestException('El nombre no puede estar vacío.');
      }
      usuario.nombre = dto.nombre.trim();
    }
    if (dto.apellido !== undefined) {
      if (dto.apellido === null || !dto.apellido.trim()) {
        throw new BadRequestException('El apellido no puede estar vacío.');
      }
      usuario.apellido = dto.apellido.trim();
    }
    if (dto.correo !== undefined) {
      if (dto.correo === null || !dto.correo.trim()) {
        throw new BadRequestException('El correo no puede estar vacío.');
      }
      const correo = dto.correo.trim().toLowerCase();
      const correoExistente = await this.usuarioRepository.findOne({
        where: { correo },
      });
      if (correoExistente && correoExistente.id !== usuario.id) {
        throw new ConflictException(
          'Este correo electrónico ya está registrado.',
        );
      }
      usuario.correo = correo;
    }
    if (dto.telefono !== undefined) {
      usuario.telefono = dto.telefono?.trim() || null;
    }
    if (dto.fechaNacimiento !== undefined) {
      usuario.fechaNacimiento = dto.fechaNacimiento || null;
    }
    if (dto.direccion !== undefined) {
      usuario.direccion = dto.direccion?.trim() || null;
    }
    if (dto.especialidad !== undefined) {
      fisioterapeuta.especialidad =
        dto.especialidad?.trim() || null;
    }
    if (dto.matricula !== undefined) {
      const matricula = dto.matricula?.trim() || null;
      if (matricula) {
        const matriculaExistente =
          await this.fisioterapeutaRepository.findOne({
            where: { matricula },
          });
        if (
          matriculaExistente &&
          matriculaExistente.id !== fisioterapeuta.id
        ) {
          throw new ConflictException(
            'La matrícula profesional ya está registrada.',
          );
        }
      }
      fisioterapeuta.matricula = matricula;
    }
    if (dto.telefonoProfesional !== undefined) {
      fisioterapeuta.telefonoProfesional =
        dto.telefonoProfesional?.trim() || null;
    }
    if (dto.biografia !== undefined) {
      fisioterapeuta.biografia =
        dto.biografia?.trim() || null;
    }
    if (dto.experiencia !== undefined) {
      fisioterapeuta.experiencia =
        dto.experiencia?.trim() || null;
    }
    if (dto.formacion !== undefined) {
      fisioterapeuta.formacion =
        dto.formacion?.trim() || null;
    }
    if (dto.consultorioId !== undefined) {
      if (dto.consultorioId === null) {
        fisioterapeuta.consultorioId = null;
      } else {
        const consultorio = await this.consultorioRepository.findOne({
          where: {
            id: dto.consultorioId,
            activo: true,
          },
        });
        if (!consultorio) {
          throw new BadRequestException(
            'El consultorio seleccionado no existe o está inactivo.',
          );
        }
        fisioterapeuta.consultorioId = consultorio.id;
      }
    }
    await this.usuarioRepository.save(usuario);
    await this.fisioterapeutaRepository.save(fisioterapeuta);
    return {
      mensaje: 'Perfil actualizado correctamente.',
      perfil: await this.obtenerPerfil(usuarioId),
    };
  }
}