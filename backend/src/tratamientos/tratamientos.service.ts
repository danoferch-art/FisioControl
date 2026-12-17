import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Tratamiento } from '../database/entities/tratamiento.entity';
import { CrearTratamientoDto } from './dto/crear-tratamiento.dto';
import { ActualizarTratamientoDto } from './dto/actualizar-tratamiento.dto';
@Injectable()
export class TratamientosService {
  constructor(
    @InjectRepository(Tratamiento)
    private readonly tratamientoRepository: Repository<Tratamiento>,
  ) {}

  async crear(dto: CrearTratamientoDto) {
    const nombre = dto.nombre.trim();
    if (!nombre) {
      throw new BadRequestException(
        'El nombre del tratamiento es obligatorio.',
      );
    }
    const tratamiento = this.tratamientoRepository.create({
      nombre,
      descripcion: dto.descripcion?.trim() || null,
      duracionMinutos: dto.duracionMinutos ?? null,
      recomendaciones: dto.recomendaciones?.trim() || null,
      activo: dto.activo ?? true,
    });
    const tratamientoGuardado =
      await this.tratamientoRepository.save(tratamiento);
    return {
      mensaje: 'Tratamiento registrado correctamente.',
      tratamiento: tratamientoGuardado,
    };
  }

  async listar() {
    return this.tratamientoRepository.find({
      where: {
        eliminadoEn: IsNull(),
      },
      order: {
        nombre: 'ASC',
      },
    });
  }

  async obtenerPorId(id: number) {
    const tratamiento = await this.tratamientoRepository.findOne({
      where: {
        id,
        eliminadoEn: IsNull(),
      },
    });
    if (!tratamiento) {
      throw new NotFoundException(
        'No se encontró el tratamiento solicitado.',
      );
    }
    return tratamiento;
  }

  async actualizar(
    id: number,
    dto: ActualizarTratamientoDto,
  ) {
    const tratamiento = await this.obtenerPorId(id);
    if (dto.nombre !== undefined) {
      const nombre = dto.nombre.trim();
      if (!nombre) {
        throw new BadRequestException(
          'El nombre del tratamiento no puede estar vacío.',
        );
      }
      tratamiento.nombre = nombre;
    }
    if (dto.descripcion !== undefined) {
      tratamiento.descripcion = dto.descripcion?.trim() || null;
    }
    if (dto.duracionMinutos !== undefined) {
      tratamiento.duracionMinutos = dto.duracionMinutos;
    }
    if (dto.recomendaciones !== undefined) {
      tratamiento.recomendaciones =
        dto.recomendaciones?.trim() || null;
    }
    if (dto.activo !== undefined) {
      tratamiento.activo = dto.activo;
    }
    const tratamientoActualizado =
      await this.tratamientoRepository.save(tratamiento);
    return {
      mensaje: 'Tratamiento actualizado correctamente.',
      tratamiento: tratamientoActualizado,
    };
  }
  async eliminar(id: number) {
    const tratamiento = await this.obtenerPorId(id);
    await this.tratamientoRepository.update(tratamiento.id, {
    activo: false,
    eliminadoEn: new Date(),
  });
  return {
    mensaje: 'Tratamiento eliminado correctamente.',
  };
}}