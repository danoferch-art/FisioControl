import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consultorio } from '../database/entities/consultorio.entity';
@Injectable()
export class ConsultoriosService {
  constructor(
    @InjectRepository(Consultorio)
    private readonly consultorioRepository: Repository<Consultorio>,
  ) {}
  async listarConsultorios() {
    return this.consultorioRepository.find({
      where: {
        activo: true,
      },
      select: {
        id: true,
        nombre: true,
      },
      order: {
        nombre: 'ASC',
      },
    });
  }
}