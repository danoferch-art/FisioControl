import {
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cita } from '../database/entities/cita.entity';
import { Sesion } from '../database/entities/sesion.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
@Injectable()
export class EstadisticasService {
  constructor(
    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,

    @InjectRepository(Sesion)
    private readonly sesionRepository: Repository<Sesion>,

    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,

    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,

    @InjectRepository(PacienteTratamiento)
    private readonly pacienteTratamientoRepository: Repository<PacienteTratamiento>,
  ) {}

  private async obtenerFisioterapeutaId(usuarioId: number) {
    const fisioterapeuta = await this.fisioterapeutaRepository.findOne({
      where: {
        usuarioId,
        activo: true,
      },
    });
    if (!fisioterapeuta) {
      throw new ForbiddenException(
        'No tienes un perfil de fisioterapeuta activo.',
      );
    }
    return fisioterapeuta.id;
  }

  async obtenerResumen(usuarioId: number) {
    const fisioterapeutaId =
      await this.obtenerFisioterapeutaId(usuarioId);
    const totalPacientes = await this.pacienteRepository.count({
      where: { fisioterapeutaId },
    });
    const totalSesiones = await this.sesionRepository.count({
      where: { fisioterapeutaId },
    });
    const totalCitas = await this.citaRepository.count({
      where: { fisioterapeutaId },
    });
    const totalCitasCompletadas = await this.citaRepository.count({
      where: {
        fisioterapeutaId,
        estado: 'completada',
      },
    });
    const totalTratamientosActivos =
      await this.pacienteTratamientoRepository.count({
        where: {
          fisioterapeutaId,
          estado: 'en_curso',
        },
      });
    const citasPorEstado = await this.citaRepository
      .createQueryBuilder('cita')
      .select('cita.estado', 'estado')
      .addSelect('COUNT(cita.id)', 'total')
      .where('cita.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .groupBy('cita.estado')
      .getRawMany();
    return {
      totalPacientes,
      totalCitas,
      totalCitasCompletadas,
      totalSesiones,
      totalTratamientosActivos,
      citasPorEstado,
    };
  }

  async obtenerCitasPorMes(usuarioId: number, anio: number) {
    const fisioterapeutaId =
      await this.obtenerFisioterapeutaId(usuarioId);
    return this.citaRepository
      .createQueryBuilder('cita')
      .select('MONTH(cita.fechaHoraInicio)', 'mes')
      .addSelect('COUNT(cita.id)', 'total')
      .where('cita.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .andWhere('YEAR(cita.fechaHoraInicio) = :anio', { anio })
      .groupBy('MONTH(cita.fechaHoraInicio)')
      .orderBy('mes', 'ASC')
      .getRawMany();
  }

  async obtenerSesionesPorMes(usuarioId: number, anio: number) {
    const fisioterapeutaId =
      await this.obtenerFisioterapeutaId(usuarioId);
    return this.sesionRepository
      .createQueryBuilder('sesion')
      .select('MONTH(sesion.fechaSesion)', 'mes')
      .addSelect('COUNT(sesion.id)', 'total')
      .where('sesion.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .andWhere('YEAR(sesion.fechaSesion) = :anio', { anio })
      .groupBy('MONTH(sesion.fechaSesion)')
      .orderBy('mes', 'ASC')
      .getRawMany();
  }

  async obtenerPacientesPorMes(usuarioId: number, anio: number) {
    const fisioterapeutaId =
      await this.obtenerFisioterapeutaId(usuarioId);
    return this.pacienteRepository
      .createQueryBuilder('paciente')
      .select('MONTH(paciente.creadoEn)', 'mes')
      .addSelect('COUNT(paciente.id)', 'total')
      .where('paciente.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId,
      })
      .andWhere('YEAR(paciente.creadoEn) = :anio', { anio })
      .groupBy('MONTH(paciente.creadoEn)')
      .orderBy('mes', 'ASC')
      .getRawMany();
  }

  async obtenerTiposTratamiento(usuarioId: number) {
    const fisioterapeutaId =
      await this.obtenerFisioterapeutaId(usuarioId);
    return this.pacienteTratamientoRepository
      .createQueryBuilder('pacienteTratamiento')
      .innerJoin(
        'pacienteTratamiento.tratamiento',
        'tratamiento',
      )
      .select('tratamiento.nombre', 'nombre')
      .addSelect('COUNT(pacienteTratamiento.id)', 'cantidad')
      .where(
        'pacienteTratamiento.fisioterapeutaId = :fisioterapeutaId',
        { fisioterapeutaId },
      )
      .groupBy('tratamiento.id')
      .addGroupBy('tratamiento.nombre')
      .orderBy('cantidad', 'DESC')
      .getRawMany();
  }
}