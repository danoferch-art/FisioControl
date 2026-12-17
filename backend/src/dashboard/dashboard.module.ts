import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Cita } from '../database/entities/cita.entity';
import { Sesion } from '../database/entities/sesion.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Fisioterapeuta,
      Paciente,
      Cita,
      Sesion,
      PacienteTratamiento,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}