import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearPacienteDto } from './dto/crear-paciente.dto';
import { ActualizarPacienteDto } from './dto/actualizar-paciente.dto';

@Injectable()
export class PacientesService {
  constructor(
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

  async crear(usuarioId: number, dto: CrearPacienteDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    try {
      const paciente = this.pacienteRepository.create({
        ...dto,
        nombres: dto.nombres.trim(),
        apellidos: dto.apellidos.trim(),
        ci: dto.ci.trim(),
        sexo: dto.sexo ?? 'no_especificado',
        activo: true,
        fisioterapeutaId: fisioterapeuta.id,
      });
      const pacienteGuardado =
        await this.pacienteRepository.save(paciente);
      return {
        mensaje: 'Paciente registrado correctamente',
        paciente: pacienteGuardado,
      };
    } catch (error: unknown) {
      const codigoError = (error as { code?: string })?.code;
      if (codigoError === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'Ya existe un paciente registrado con ese CI',
        );
      }
      throw error;
    }
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.pacienteRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async obtenerUno(usuarioId: number, pacienteId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.pacienteRepository.findOne({
      where: {
        id: pacienteId,
        fisioterapeutaId: fisioterapeuta.id,
      },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return paciente;
  }

  async actualizar(
    usuarioId: number,
    pacienteId: number,
    dto: ActualizarPacienteDto,
  ) {
    const paciente = await this.obtenerUno(usuarioId, pacienteId);
    Object.assign(paciente, dto);
    if (dto.nombres !== undefined) {
      paciente.nombres = dto.nombres.trim();
    }
    if (dto.apellidos !== undefined) {
      paciente.apellidos = dto.apellidos.trim();
    }
    if (dto.ci !== undefined) {
      paciente.ci = dto.ci.trim();
    }
    try {
      const pacienteActualizado =
        await this.pacienteRepository.save(paciente);
      return {
        mensaje: 'Paciente actualizado correctamente',
        paciente: pacienteActualizado,
      };
    } catch (error: unknown) {
      const codigoError = (error as { code?: string })?.code;
      if (codigoError === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'Ya existe otro paciente registrado con ese CI',
        );
      }
      throw error;
    }
  }

  async desactivar(usuarioId: number, pacienteId: number) {
    const paciente = await this.obtenerUno(usuarioId, pacienteId);
    if (!paciente.activo) {
      return {
        mensaje: 'El paciente ya se encuentra inactivo',
      };
    }
    paciente.activo = false;
    await this.pacienteRepository.save(paciente);
    return {
      mensaje: 'Paciente desactivado correctamente',
    };
  }

  async activar(usuarioId: number, pacienteId: number) {
    const paciente = await this.obtenerUno(usuarioId, pacienteId);
    if (paciente.activo) {
      return {
        mensaje: 'El paciente ya se encuentra activo',
      };
    }
    paciente.activo = true;
    await this.pacienteRepository.save(paciente);
    return {
      mensaje: 'Paciente activado correctamente',
    };
  }

  async eliminar(usuarioId: number, pacienteId: number) {
    const paciente = await this.obtenerUno(usuarioId, pacienteId);
    await this.pacienteRepository.softDelete({
      id: paciente.id,
      fisioterapeutaId: paciente.fisioterapeutaId,
    });
    return {
      mensaje: 'Paciente eliminado correctamente',
    };
  }
}