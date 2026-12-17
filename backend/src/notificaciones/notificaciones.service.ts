import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notificacion } from '../database/entities/notificacion.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
@Injectable()
export class NotificacionesService {
  constructor(
    @InjectRepository(Notificacion)
    private readonly notificacionRepository: Repository<Notificacion>,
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
        'No tienes un perfil de fisioterapeuta activo.',
      );
    }
    return fisioterapeuta;
  }

  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.notificacionRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
      },
      relations: {
        cita: true,
      },
      order: {
        creadoEn: 'DESC',
      },
    });
  }

  async listarNoLeidas(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.notificacionRepository.find({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
        leida: false,
      },
      relations: {
        cita: true,
      },
      order: {
        creadoEn: 'DESC',
      },
    });
  }

  async contarNoLeidas(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const total = await this.notificacionRepository.count({
      where: {
        fisioterapeutaId: fisioterapeuta.id,
        leida: false,
      },
    });
    return { total };
  }

  async marcarLeida(usuarioId: number, id: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const notificacion = await this.notificacionRepository.findOne({
      where: {
        id,
        fisioterapeutaId: fisioterapeuta.id,
      },
    });
    if (!notificacion) {
      throw new NotFoundException('Notificación no encontrada.');
    }
    if (!notificacion.leida) {
      notificacion.leida = true;
      notificacion.leidaEn = new Date();
      await this.notificacionRepository.save(notificacion);
    }
    return {
      mensaje: 'Notificación marcada como leída.',
      notificacion,
    };
  }

  async marcarTodasLeidas(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const resultado = await this.notificacionRepository.update(
      {
        fisioterapeutaId: fisioterapeuta.id,
        leida: false,
      },
      {
        leida: true,
        leidaEn: new Date(),
      },
    );
    return {
      mensaje: 'Todas las notificaciones fueron marcadas como leídas.',
      actualizadas: resultado.affected ?? 0,
    };
  }

  async eliminar(usuarioId: number, id: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const notificacion = await this.notificacionRepository.findOne({
      where: {
        id,
        fisioterapeutaId: fisioterapeuta.id,
      },
    });
    if (!notificacion) {
      throw new NotFoundException('Notificación no encontrada.');
    }
    await this.notificacionRepository.remove(notificacion);
    return {
      mensaje: 'Notificación eliminada correctamente.',
    };
  }
}