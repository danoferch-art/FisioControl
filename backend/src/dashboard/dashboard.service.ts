import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Cita } from '../database/entities/cita.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,
    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,
    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,
    @InjectRepository(PacienteTratamiento)
    private readonly pacienteTratamientoRepository: Repository<PacienteTratamiento>,
  ) {}
  async obtenerResumen(usuarioId: number) {
    const fisioterapeuta = await this.fisioterapeutaRepository.findOne({
      where: {
        usuarioId,
        activo: true,
      },
    });
    if (!fisioterapeuta) {
      throw new NotFoundException(
        'No se encontró un perfil de fisioterapeuta activo para este usuario',
      );
    }
    const fisioterapeutaId = fisioterapeuta.id;
    const [
      totalPacientes,
      citasHoy,
      citasCompletadas,
      tratamientosActivos,
      proximasCitas,
    ] = await Promise.all([

      this.pacienteRepository.count({
        where: {
          fisioterapeutaId,
          activo: true,
        },
      }),

      this.citaRepository
        .createQueryBuilder('cita')
        .where('cita.fisioterapeuta_id = :fisioterapeutaId', {
          fisioterapeutaId,
        })
        .andWhere('DATE(cita.fecha_hora_inicio) = CURDATE()')
        .andWhere('cita.estado IN (:...estados)', {
          estados: ['pendiente', 'confirmada'],
        })
        .getCount(),

      this.citaRepository.count({
        where: {
          fisioterapeutaId,
          estado: 'completada',
        },
      }),

      this.pacienteTratamientoRepository.count({
        where: {
          fisioterapeutaId,
          estado: 'en_curso',
        },
      }),

      this.citaRepository
        .createQueryBuilder('cita')
        .leftJoinAndSelect('cita.paciente', 'paciente')
        .where('cita.fisioterapeuta_id = :fisioterapeutaId', {
          fisioterapeutaId,
        })
        .andWhere('cita.fecha_hora_inicio >= NOW()')
        .andWhere('cita.estado IN (:...estados)', {
          estados: ['pendiente', 'confirmada'],
        })
        .orderBy('cita.fecha_hora_inicio', 'ASC')
        .take(5)
        .getMany(),
    ]);
    return {
      totalPacientes,
      citasHoy,
      citasCompletadas,
      tratamientosActivos,
      proximasCitas: proximasCitas.map((cita) => ({
        id: cita.id,
        paciente: cita.paciente
          ? `${cita.paciente.nombres} ${cita.paciente.apellidos}`
          : 'Paciente',
        fechaHoraInicio: cita.fechaHoraInicio,
        fechaHoraFin: cita.fechaHoraFin,
        estado: cita.estado,
        motivo: cita.motivo,
      })),
    };
  }
}