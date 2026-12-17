import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Configuracion } from '../database/entities/configuracion.entity';
import { CrearConfiguracionDto } from './dto/crear-configuracion.dto';
import { ActualizarConfiguracionDto } from './dto/actualizar-configuracion.dto';
@Injectable()
export class ConfiguracionesService {
  constructor(
    @InjectRepository(Configuracion)
    private readonly configuracionRepository: Repository<Configuracion>,
  ) {}

  async crear(dto: CrearConfiguracionDto) {
    const existente = await this.configuracionRepository.findOne({
      where: { clave: dto.clave },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe una configuración con esa clave.',
      );
    }
    const configuracion = this.configuracionRepository.create(dto);
    return this.configuracionRepository.save(configuracion);
  }

  async listar() {
    return this.configuracionRepository.find({
      order: { clave: 'ASC' },
    });
  }

  async obtenerPorId(id: number) {
    const configuracion = await this.configuracionRepository.findOne({
      where: { id },
    });
    if (!configuracion) {
      throw new NotFoundException('Configuración no encontrada.');
    }
    return configuracion;
  }

  async actualizar(id: number, dto: ActualizarConfiguracionDto) {
    const configuracion = await this.obtenerPorId(id);
    if (dto.clave && dto.clave !== configuracion.clave) {
      const existente = await this.configuracionRepository.findOne({
        where: { clave: dto.clave },
      });
      if (existente) {
        throw new ConflictException(
          'Ya existe una configuración con esa clave.',
        );
      }
    }
    Object.assign(configuracion, dto);
    return this.configuracionRepository.save(configuracion);
  }

  async eliminar(id: number) {
    const configuracion = await this.obtenerPorId(id);
    await this.configuracionRepository.remove(configuracion);
    return {
      mensaje: 'Configuración eliminada correctamente.',
    };
  }
}