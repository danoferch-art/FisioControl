import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PreferenciaUsuario } from '../database/entities/preferencia-usuario.entity';
import { ActualizarPreferenciasDto } from './dto/actualizar-preferencias.dto';
@Injectable()
export class PreferenciasUsuarioService {
  constructor(
    @InjectRepository(PreferenciaUsuario)
    private readonly preferenciasRepository: Repository<PreferenciaUsuario>,
  ) {}

  private async obtenerOCrear(usuarioId: number) {
    let preferencias = await this.preferenciasRepository.findOne({
      where: { usuarioId },
    });
    if (!preferencias) {
      preferencias = this.preferenciasRepository.create({
        usuarioId,
      });
      preferencias = await this.preferenciasRepository.save(preferencias);
    }
    return preferencias;
  }

  async obtenerPreferencias(usuarioId: number) {
    return this.obtenerOCrear(usuarioId);
  }

  async actualizarPreferencias(
    usuarioId: number,
    dto: ActualizarPreferenciasDto,
  ) {
    const preferencias = await this.obtenerOCrear(usuarioId);
    Object.assign(preferencias, dto);
    return this.preferenciasRepository.save(preferencias);
  }
}