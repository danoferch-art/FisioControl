import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sesion } from '../database/entities/sesion.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Cita } from '../database/entities/cita.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearSesionDto } from './dto/crear-sesion.dto';
import { ActualizarSesionDto } from './dto/actualizar-sesion.dto';

@Injectable()
export class SesionesService {
  constructor(
    @InjectRepository(Sesion)
    private readonly sesionRepository: Repository<Sesion>,

    @InjectRepository(PacienteTratamiento)
    private readonly pacienteTratamientoRepository: Repository<PacienteTratamiento>,

    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,

    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,
  ) {}

  private async obtenerFisioterapeuta(usuarioId: number) {
    const fisioterapeuta = await this.fisioterapeutaRepository.findOne({
      where: {
        usuarioId,
        activo: true,
      },
    });
    if (!fisioterapeuta) {
      throw new ForbiddenException(
        'No se encontró un perfil de fisioterapeuta activo para esta cuenta',
      );
    }
    return fisioterapeuta;
  }

  private async obtenerAsignacionPropia(
    asignacionId: number,
    fisioterapeutaId: number,
  ) {
    const asignacion = await this.pacienteTratamientoRepository.findOne({
      where: {
        id: asignacionId,
        fisioterapeutaId,
      },
      relations: {
        paciente: true,
        tratamiento: true,
      },
    });
    if (!asignacion) {
      throw new NotFoundException(
        'Asignación de tratamiento no encontrada',
      );
    }
    return asignacion;
  }

  private validarEstadoAsignacion(estado: string) {
    if (estado === 'finalizado' || estado === 'suspendido') {
      throw new BadRequestException(
        'No se pueden registrar sesiones en una asignación finalizada o suspendida',
      );
    }
  }

  private async validarCita(
    citaId: number,
    pacienteId: number,
    fisioterapeutaId: number,
  ) {
    const cita = await this.citaRepository.findOne({
      where: {
        id: citaId,
        pacienteId,
        fisioterapeutaId,
      },
    });
    if (!cita) {
      throw new BadRequestException(
        'La cita no existe o no pertenece al paciente y fisioterapeuta de esta sesión',
      );
    }
    return cita;
  }

  private async obtenerSesionPropia(
    sesionId: number,
    fisioterapeutaId: number,
  ) {
    const sesion = await this.sesionRepository.findOne({
      where: {
        id: sesionId,
        fisioterapeutaId,
      },
      relations: {
        pacienteTratamiento: true,
        cita: true,
      },
    });
    if (!sesion) {
      throw new NotFoundException('Sesión no encontrada');
    }
    return sesion;
  }

  async crear(usuarioId: number, dto: CrearSesionDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const asignacion = await this.obtenerAsignacionPropia(
      dto.pacienteTratamientoId,
      fisioterapeuta.id,
    );
    this.validarEstadoAsignacion(asignacion.estado);
    if (dto.citaId != null) {
      await this.validarCita(
        dto.citaId,
        asignacion.pacienteId,
        fisioterapeuta.id,
      );
    }
    const sesion = this.sesionRepository.create({
      pacienteTratamientoId: asignacion.id,
      pacienteId: asignacion.pacienteId,
      fisioterapeutaId: fisioterapeuta.id,
      citaId: dto.citaId ?? null,
      fechaSesion: dto.fechaSesion
        ? new Date(dto.fechaSesion)
        : new Date(),
      numeroSesion: dto.numeroSesion ?? null,
      procedimientos: dto.procedimientos?.trim() || null,
      observaciones: dto.observaciones?.trim() || null,
      evolucion: dto.evolucion?.trim() || null,
    });
    const sesionGuardada = await this.sesionRepository.save(sesion);
    return {
      mensaje: 'Sesión registrada correctamente',
      sesion: sesionGuardada,
    };
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.sesionRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        pacienteTratamiento: true,
        cita: true,
      },
      order: {
        fechaSesion: 'DESC',
      },
    });
  }

  async obtenerUno(usuarioId: number, sesionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.obtenerSesionPropia(
      sesionId,
      fisioterapeuta.id,
    );
  }

  async actualizar(
    usuarioId: number,
    sesionId: number,
    dto: ActualizarSesionDto,
  ) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const sesion = await this.obtenerSesionPropia(
      sesionId,
      fisioterapeuta.id,
    );
    if (dto.citaId !== undefined) {
      if (dto.citaId === null) {
        sesion.citaId = null;
      } else {
        await this.validarCita(
          dto.citaId,
          sesion.pacienteId,
          fisioterapeuta.id,
        );
        sesion.citaId = dto.citaId;
      }
    }
    if (dto.fechaSesion !== undefined) {
      sesion.fechaSesion = new Date(dto.fechaSesion);
    }
    if (dto.numeroSesion !== undefined) {
      sesion.numeroSesion = dto.numeroSesion;
    }
    if (dto.procedimientos !== undefined) {
      sesion.procedimientos = dto.procedimientos?.trim() || null;
    }
    if (dto.observaciones !== undefined) {
      sesion.observaciones = dto.observaciones?.trim() || null;
    }
    if (dto.evolucion !== undefined) {
      sesion.evolucion = dto.evolucion?.trim() || null;
    }
    const sesionActualizada = await this.sesionRepository.save(sesion);
    return {
      mensaje: 'Sesión actualizada correctamente',
      sesion: sesionActualizada,
    };
  }

  async eliminar(usuarioId: number, sesionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const sesion = await this.obtenerSesionPropia(
      sesionId,
      fisioterapeuta.id,
    );
    await this.sesionRepository.delete(sesion.id);
    return {
      mensaje: 'Sesión eliminada correctamente',
    };
  }
}