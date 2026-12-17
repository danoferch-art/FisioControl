import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistroAcceso } from '../database/entities/registro-acceso.entity';

@Injectable()
export class RegistrosAccesoService {
  constructor(
    @InjectRepository(RegistroAcceso)
    private readonly registroRepository: Repository<RegistroAcceso>,
  ) {}
  async obtenerMisRegistros(
    usuarioId: number,
    pagina = 1,
    limite = 20,
  ) {
    pagina = Number.isFinite(pagina) && pagina > 0
      ? Math.floor(pagina)
      : 1;
    limite = Number.isFinite(limite) && limite > 0
      ? Math.min(Math.floor(limite), 100)
      : 20;
    const [registros, total] = await this.registroRepository.findAndCount({
      where: {
        usuarioId,
      },
      select: {
        id: true,
        correoIntentado: true,
        ip: true,
        navegador: true,
        evento: true,
        fechaHora: true,
      },
      order: {
        fechaHora: 'DESC',
      },
      skip: (pagina - 1) * limite,
      take: limite,
    });
    return {
      registros,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite),
    };
  }
}