import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AntecedenteMedico } from '../database/entities/antecedente-medico.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CrearAntecedenteMedicoDto } from './dto/crear-antecedente-medico.dto';
import { ActualizarAntecedenteMedicoDto } from './dto/actualizar-antecedente-medico.dto';
@Injectable()
export class AntecedentesMedicosService {
  constructor(
    @InjectRepository(AntecedenteMedico)
    private readonly antecedenteRepository: Repository<AntecedenteMedico>,
    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,
    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,
  ) {}
  // perfil fisio autenticado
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
  // verifica paciente del fisio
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
  //antecedente del paciente
  private async obtenerAntecedentePropio(
    antecedenteId: number,
    fisioterapeutaId: number,
  ) {
    const antecedente = await this.antecedenteRepository.findOne({
      where: {
        id: antecedenteId,
        paciente: {
          fisioterapeutaId,
        },
      },
      relations: {
        paciente: true,
      },
    });
    if (!antecedente) {
      throw new NotFoundException('Antecedente médico no encontrado');
    }
    return antecedente;
  }
  //registra antecedente 
  async crear(usuarioId: number, dto: CrearAntecedenteMedicoDto) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.obtenerPacientePropio(
      dto.pacienteId,
      fisioterapeuta.id,
    );
    const antecedente = this.antecedenteRepository.create({
      pacienteId: paciente.id,
      tipo: dto.tipo?.trim() || null,
      descripcion: dto.descripcion.trim(),
    });
    const antecedenteGuardado =
      await this.antecedenteRepository.save(antecedente);
    return {
      mensaje: 'Antecedente médico registrado correctamente',
      antecedente: antecedenteGuardado,
    };
  }
  async listar(usuarioId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.antecedenteRepository.find({
      where: {
        paciente: {
          fisioterapeutaId: fisioterapeuta.id,
        },
      },
      relations: {
        paciente: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }
  async obtenerUno(usuarioId: number, antecedenteId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    return this.obtenerAntecedentePropio(
      antecedenteId,
      fisioterapeuta.id,
    );
  }
  async actualizar(
    usuarioId: number,
    antecedenteId: number,
    dto: ActualizarAntecedenteMedicoDto,
  ) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const antecedente = await this.obtenerAntecedentePropio(
      antecedenteId,
      fisioterapeuta.id,
    );
    if (dto.tipo !== undefined) {
      antecedente.tipo = dto.tipo?.trim() || null;
    }
    if (dto.descripcion !== undefined) {
      antecedente.descripcion = dto.descripcion.trim();
    }
    const antecedenteActualizado =
      await this.antecedenteRepository.save(antecedente);
    return {
      mensaje: 'Antecedente médico actualizado correctamente',
      antecedente: antecedenteActualizado,
    };
  }
  async eliminar(usuarioId: number, antecedenteId: number) {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const antecedente = await this.obtenerAntecedentePropio(
      antecedenteId,
      fisioterapeuta.id,
    );
    await this.antecedenteRepository.softDelete(antecedente.id);
    return {
      mensaje: 'Antecedente médico eliminado correctamente',
    };
  }
}