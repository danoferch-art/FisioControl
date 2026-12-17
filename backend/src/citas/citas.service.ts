import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cita } from '../database/entities/cita.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearCitaDto } from './dto/crear-cita.dto';
import { ActualizarCitaDto } from './dto/actualizar-cita.dto';

@Injectable()
export class CitasService {
  constructor(
    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,
    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,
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
      throw new NotFoundException(
        'No se encontró un perfil de fisioterapeuta activo.',
      );
    }
    return fisioterapeuta;
  }

  private async verificarPaciente(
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
        'No se encontró un paciente activo con ese identificador.',
      );
    }
    return paciente;
  }

  private validarFechas(inicio: Date, fin: Date) {
    if (
      !(inicio instanceof Date) ||
      !(fin instanceof Date) ||
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fin.getTime())
    ) {
      throw new BadRequestException(
        'Las fechas y horas de la cita no son válidas.',
      );
    }
    if (fin <= inicio) {
      throw new BadRequestException(
        'La hora de finalización debe ser posterior a la hora de inicio.',
      );
    }
  }

  private async verificarDisponibilidad(
    fisioterapeutaId: number,
    inicio: Date,
    fin: Date,
    excluirCitaId?: number,
  ) {
    const query = this.citaRepository
      .createQueryBuilder('cita')
      .where('cita.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .andWhere('cita.fechaHoraInicio < :fin', { fin })
      .andWhere('cita.fechaHoraFin > :inicio', { inicio })
      .andWhere('cita.estado != :cancelada', {
        cancelada: 'cancelada',
      });
    if (excluirCitaId !== undefined) {
      query.andWhere('cita.id != :excluirCitaId', {
        excluirCitaId,
      });
    }
    const citaExistente = await query.getOne();
    if (citaExistente) {
      throw new ConflictException(
        'El horario seleccionado ya está ocupado por otra cita.',
      );
    }
  }

  private async obtenerCitaCompleta(id: number) {
    return this.citaRepository.findOne({
      where: { id },
      relations: {
        paciente: true,
      },
    });
  }

  async crear(usuarioId: number, dto: CrearCitaDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    await this.verificarPaciente(
      dto.pacienteId,
      fisioterapeuta.id,
    );
    const inicio = new Date(dto.fechaHoraInicio);
    const fin = new Date(dto.fechaHoraFin);
    this.validarFechas(inicio, fin);
    await this.verificarDisponibilidad(
      fisioterapeuta.id,
      inicio,
      fin,
    );
    const cita = this.citaRepository.create({
      pacienteId: dto.pacienteId,
      fisioterapeutaId: fisioterapeuta.id,
      fechaHoraInicio: inicio,
      fechaHoraFin: fin,
      estado: 'pendiente',
      motivo: dto.motivo ?? null,
      observaciones: dto.observaciones ?? null,
    });
    const citaGuardada = await this.citaRepository.save(cita);
    const citaCompleta = await this.obtenerCitaCompleta(citaGuardada.id);
    return {
      mensaje: 'La cita se registró correctamente.',
      cita: citaCompleta,
    };
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.citaRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        paciente: true,
      },
      order: {
        fechaHoraInicio: 'ASC',
      },
    });
  }

  async obtenerPorId(usuarioId: number, id: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const cita = await this.citaRepository.findOne({
      where: {
        id,
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        paciente: true,
      },
    });
    if (!cita) {
      throw new NotFoundException(
        'No se encontró la cita o no pertenece a tu consultorio.',
      );
    }
    return cita;
  }

  async actualizar(
    usuarioId: number,
    id: number,
    dto: ActualizarCitaDto,
  ) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const cita = await this.citaRepository.findOne({
      where: {
        id,
        fisioterapeutaId: fisioterapeuta.id,
      },
    });
    if (!cita) {
      throw new NotFoundException(
        'No se encontró la cita o no pertenece a tu consultorio.',
      );
    }
    const inicio = dto.fechaHoraInicio !== undefined
      ? new Date(dto.fechaHoraInicio)
      : cita.fechaHoraInicio;
    const fin = dto.fechaHoraFin !== undefined
      ? new Date(dto.fechaHoraFin)
      : cita.fechaHoraFin;
    this.validarFechas(inicio, fin);
    const nuevoEstado = dto.estado ?? cita.estado;
    const cambioHorario =
      dto.fechaHoraInicio !== undefined ||
      dto.fechaHoraFin !== undefined;
    const reactivarHorario =
      cita.estado === 'cancelada' &&
      nuevoEstado !== 'cancelada';

    if (
      nuevoEstado !== 'cancelada' &&
      (cambioHorario || reactivarHorario)
    ) {
      await this.verificarDisponibilidad(
        fisioterapeuta.id,
        inicio,
        fin,
        cita.id,
      );
    }
    if (dto.fechaHoraInicio !== undefined) {
      cita.fechaHoraInicio = inicio;
    }
    if (dto.fechaHoraFin !== undefined) {
      cita.fechaHoraFin = fin;
    }
    if (dto.estado !== undefined) {
      cita.estado = dto.estado;
    }
    if (dto.motivo !== undefined) {
      cita.motivo = dto.motivo;
    }
    if (dto.observaciones !== undefined) {
      cita.observaciones = dto.observaciones;
    }
    const citaActualizada = await this.citaRepository.save(cita);
    const citaCompleta = await this.obtenerCitaCompleta(
      citaActualizada.id,
    );
    return {
      mensaje: dto.estado !== undefined
        ? `El estado de la cita se actualizó a "${dto.estado}" correctamente.`
        : 'La cita se actualizó correctamente.',
      cita: citaCompleta,
    };
  }
}