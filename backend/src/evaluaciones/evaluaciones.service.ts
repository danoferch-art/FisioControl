import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evaluacion } from '../database/entities/evaluacion.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearEvaluacionDto } from './dto/crear-evaluacion.dto';
import { ActualizarEvaluacionDto } from './dto/actualizar-evaluacion.dto';
@Injectable()
export class EvaluacionesService {
  constructor(
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepository: Repository<Evaluacion>,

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
      throw new ForbiddenException(
        'No se encontró un perfil de fisioterapeuta activo para esta cuenta',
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
      },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return paciente;
  }

  private async obtenerEvaluacionPropia(
    evaluacionId: number,
    fisioterapeutaId: number,
  ) {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: {
        id: evaluacionId,
        fisioterapeutaId,
      },
      relations: {
        paciente: true,
      },
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    return evaluacion;
  }

  async crear(usuarioId: number, dto: CrearEvaluacionDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.obtenerPacientePropio(
      dto.pacienteId,
      fisioterapeuta.id,
    );
    const evaluacion = this.evaluacionRepository.create({
      pacienteId: paciente.id,
      fisioterapeutaId: fisioterapeuta.id,
      motivoConsulta: dto.motivoConsulta?.trim() || null,
      diagnostico: dto.diagnostico?.trim() || null,
      evaluacionFisica: dto.evaluacionFisica?.trim() || null,
      observaciones: dto.observaciones?.trim() || null,
    });
    const evaluacionGuardada =
      await this.evaluacionRepository.save(evaluacion);
    return {
      mensaje: 'Evaluación registrada correctamente',
      evaluacion: evaluacionGuardada,
    };
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.evaluacionRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        paciente: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async obtenerUno(usuarioId: number, evaluacionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.obtenerEvaluacionPropia(
      evaluacionId,
      fisioterapeuta.id,
    );
  }

  async actualizar(
    usuarioId: number,
    evaluacionId: number,
    dto: ActualizarEvaluacionDto,
  ) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const evaluacion = await this.obtenerEvaluacionPropia(
      evaluacionId,
      fisioterapeuta.id,
    );
    if (dto.motivoConsulta !== undefined) {
      evaluacion.motivoConsulta =
        dto.motivoConsulta?.trim() || null;
    }
    if (dto.diagnostico !== undefined) {
      evaluacion.diagnostico =
        dto.diagnostico?.trim() || null;
    }
    if (dto.evaluacionFisica !== undefined) {
      evaluacion.evaluacionFisica =
        dto.evaluacionFisica?.trim() || null;
    }
    if (dto.observaciones !== undefined) {
      evaluacion.observaciones =
        dto.observaciones?.trim() || null;
    }
    const evaluacionActualizada =
      await this.evaluacionRepository.save(evaluacion);
    return {
      mensaje: 'Evaluación actualizada correctamente',
      evaluacion: evaluacionActualizada,
    };
  }

  async eliminar(usuarioId: number, evaluacionId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const evaluacion = await this.obtenerEvaluacionPropia(
      evaluacionId,
      fisioterapeuta.id,
    );
    await this.evaluacionRepository.softDelete(evaluacion.id);
    return {
      mensaje: 'Evaluación eliminada correctamente',
    };
  }
}