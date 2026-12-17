import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Tratamiento } from '../database/entities/tratamiento.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearPacienteTratamientoDto } from './dto/crear-paciente-tratamiento.dto';
import { ActualizarPacienteTratamientoDto } from './dto/actualizar-paciente-tratamiento.dto';
@Injectable()
export class PacienteTratamientosService {
  constructor(
    @InjectRepository(PacienteTratamiento)
    private readonly pacienteTratamientoRepository: Repository<PacienteTratamiento>,

    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,

    @InjectRepository(Tratamiento)
    private readonly tratamientoRepository: Repository<Tratamiento>,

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
        'No se encontró un perfil de fisioterapeuta activo para esta cuenta.',
      );
    }
    return fisioterapeuta;
  }

  private async obtenerPacientePropio(
    pacienteId: number,
    fisioterapeutaId: number,
  ) {
    const paciente = await this.pacienteRepository.findOne({
      where: {
        id: pacienteId,
        fisioterapeutaId,
        activo: true,
      },
    });
    if (!paciente) {
      throw new NotFoundException(
        'Paciente no encontrado, no pertenece a tu consultorio o está inactivo.',
      );
    }
    return paciente;
  }

  private async obtenerTratamientoActivo(tratamientoId: number) {
    const tratamiento = await this.tratamientoRepository.findOne({
      where: {
        id: tratamientoId,
        activo: true,
      },
    });
    if (!tratamiento) {
      throw new NotFoundException(
        'Tratamiento no encontrado o no está activo.',
      );
    }
    return tratamiento;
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
        'Asignación de tratamiento no encontrada.',
      );
    }
    return asignacion;
  }

  private validarFecha(fecha: string, campo: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      throw new BadRequestException(
        `El campo ${campo} debe tener el formato YYYY-MM-DD.`,
      );
    }
    const [anio, mes, dia] = fecha.split('-').map(Number);
    const fechaComprobacion = new Date(
      Date.UTC(anio, mes - 1, dia),
    );
    const fechaValida =
      fechaComprobacion.getUTCFullYear() === anio &&
      fechaComprobacion.getUTCMonth() === mes - 1 &&
      fechaComprobacion.getUTCDate() === dia;
    if (!fechaValida) {
      throw new BadRequestException(
        `El campo ${campo} contiene una fecha inválida.`,
      );
    }
  }

  private validarFechas(
    fechaInicio: string,
    fechaFin?: string | null,
  ) {
    this.validarFecha(fechaInicio, 'fechaInicio');
    if (fechaFin !== undefined && fechaFin !== null) {
      this.validarFecha(fechaFin, 'fechaFin');
      if (fechaFin < fechaInicio) {
        throw new BadRequestException(
          'La fecha de finalización no puede ser anterior a la fecha de inicio.',
        );
      }
    }
  }

  private async validarNoSolapamiento(
    pacienteId: number,
    tratamientoId: number,
    fisioterapeutaId: number,
    fechaInicio: string,
    fechaFin?: string | null,
    asignacionIdExcluir?: number,
  ) {
    const consulta = this.pacienteTratamientoRepository
      .createQueryBuilder('asignacion')
      .where('asignacion.pacienteId = :pacienteId', {
        pacienteId,
      })
      .andWhere('asignacion.tratamientoId = :tratamientoId', {
        tratamientoId,
      })
      .andWhere('asignacion.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .andWhere('asignacion.fechaInicio <= :fechaFin', {
        fechaFin: fechaFin ?? '9999-12-31',
      })
      .andWhere(
        '(asignacion.fechaFin IS NULL OR asignacion.fechaFin >= :fechaInicio)',
        { fechaInicio },
      );
    if (asignacionIdExcluir !== undefined) {
      consulta.andWhere('asignacion.id != :asignacionIdExcluir', {
        asignacionIdExcluir,
      });
    }

    const asignacionExistente = await consulta.getOne();
    if (asignacionExistente) {
      throw new ConflictException(
        'El paciente ya tiene asignado este tratamiento durante ese periodo.',
      );
    }
  }

  async crear(usuarioId: number, dto: CrearPacienteTratamientoDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.obtenerPacientePropio(
      dto.pacienteId,
      fisioterapeuta.id,
    );
    const tratamiento = await this.obtenerTratamientoActivo(
      dto.tratamientoId,
    );
    this.validarFechas(dto.fechaInicio, dto.fechaFin);
    await this.validarNoSolapamiento(
      paciente.id,
      tratamiento.id,
      fisioterapeuta.id,
      dto.fechaInicio,
      dto.fechaFin,
    );
    const asignacion = this.pacienteTratamientoRepository.create({
      pacienteId: paciente.id,
      tratamientoId: tratamiento.id,
      fisioterapeutaId: fisioterapeuta.id,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin ?? null,
      estado: dto.estado ?? 'planificado',
      objetivos: dto.objetivos?.trim() || null,
      observaciones: dto.observaciones?.trim() || null,
    });
    const asignacionGuardada =
      await this.pacienteTratamientoRepository.save(asignacion);
    const asignacionCompleta =
      await this.obtenerAsignacionPropia(
        asignacionGuardada.id,
        fisioterapeuta.id,
      );
    return {
      mensaje: 'Tratamiento asignado al paciente correctamente.',
      asignacion: asignacionCompleta,
    };
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.pacienteTratamientoRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        paciente: true,
        tratamiento: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async obtenerUno(usuarioId: number, asignacionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.obtenerAsignacionPropia(
      asignacionId,
      fisioterapeuta.id,
    );
  }

  async actualizar(
    usuarioId: number,
    asignacionId: number,
    dto: ActualizarPacienteTratamientoDto,
  ) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const asignacion = await this.obtenerAsignacionPropia(
      asignacionId,
      fisioterapeuta.id,
    );
    const nuevaFechaInicio =
      dto.fechaInicio ?? asignacion.fechaInicio;
    const nuevaFechaFin =
      dto.fechaFin !== undefined
        ? dto.fechaFin
        : asignacion.fechaFin;
    this.validarFechas(nuevaFechaInicio, nuevaFechaFin);
    await this.validarNoSolapamiento(
      asignacion.pacienteId,
      asignacion.tratamientoId,
      fisioterapeuta.id,
      nuevaFechaInicio,
      nuevaFechaFin,
      asignacion.id,
    );
    if (dto.fechaInicio !== undefined) {
      asignacion.fechaInicio = dto.fechaInicio;
    }
    if (dto.fechaFin !== undefined) {
      asignacion.fechaFin = dto.fechaFin;
    }
    if (dto.estado !== undefined) {
      asignacion.estado = dto.estado;
    }
    if (dto.objetivos !== undefined) {
      asignacion.objetivos = dto.objetivos?.trim() || null;
    }
    if (dto.observaciones !== undefined) {
      asignacion.observaciones =
        dto.observaciones?.trim() || null;
    }
    const asignacionActualizada =
      await this.pacienteTratamientoRepository.save(asignacion);
    return {
      mensaje: 'Asignación de tratamiento actualizada correctamente.',
      asignacion: asignacionActualizada,
    };
  }

  async eliminar(usuarioId: number, asignacionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const asignacion = await this.obtenerAsignacionPropia(
      asignacionId,
      fisioterapeuta.id,
    );
    await this.pacienteTratamientoRepository.softDelete(
      asignacion.id,
    );
    return {
      mensaje: 'Asignación de tratamiento eliminada correctamente.',
    };
  }
}