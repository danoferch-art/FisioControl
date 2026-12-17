import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cita } from '../database/entities/cita.entity';
import { Notificacion } from '../database/entities/notificacion.entity';
@Injectable()
export class RecordatoriosService {
  private readonly logger = new Logger(RecordatoriosService.name);
  constructor(
    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,
    @InjectRepository(Notificacion)
    private readonly notificacionRepository: Repository<Notificacion>,
  ) {}
  @Cron(CronExpression.EVERY_MINUTE)
  async generarRecordatorios() {
    try {
      const citas = await this.citaRepository
        .createQueryBuilder('cita')
        .leftJoinAndSelect('cita.paciente', 'paciente')
        .where(
          'cita.fechaHoraInicio > DATE_ADD(NOW(), INTERVAL 59 MINUTE)',
        )
        .andWhere(
          'cita.fechaHoraInicio <= DATE_ADD(NOW(), INTERVAL 60 MINUTE)',
        )
        .andWhere('cita.estado IN (:...estados)', {
          estados: ['pendiente', 'confirmada'],
        })
        .getMany();
      for (const cita of citas) {
        const nombrePaciente =
          `${cita.paciente.nombres} ${cita.paciente.apellidos}`;
        const horaCita = new Date(cita.fechaHoraInicio).toLocaleTimeString(
          'es-BO',
          {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'America/La_Paz',
          },
        );
        await this.notificacionRepository
          .createQueryBuilder()
          .insert()
          .into(Notificacion)
          .values({
            fisioterapeutaId: cita.fisioterapeutaId,
            citaId: cita.id,
            titulo: 'Recordatorio de cita',
            mensaje: `Tienes una cita con ${nombrePaciente} dentro de una hora, a las ${horaCita}.`,
            leida: false,
            leidaEn: null,
          })
          .orIgnore()
          .execute();
      }
      if (citas.length > 0) {
        this.logger.log(
          `Se revisaron ${citas.length} citas para generar recordatorios.`,
        );
      }
    } catch (error) {
      this.logger.error(
        'Error al generar los recordatorios de citas.',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}