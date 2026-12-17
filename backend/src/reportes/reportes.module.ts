import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { AntecedenteMedico } from '../database/entities/antecedente-medico.entity';
import { Evaluacion } from '../database/entities/evaluacion.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Sesion } from '../database/entities/sesion.entity';
import { Cita } from '../database/entities/cita.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { RolPermiso } from '../database/entities/rol-permiso.entity';
import { AuthModule } from '../auth/auth.module';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Paciente,
      Fisioterapeuta,
      AntecedenteMedico,
      Evaluacion,
      PacienteTratamiento,
      Sesion,
      Cita,
      Usuario,
      RolPermiso,
    ]),
    AuthModule,
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
  exports: [ReportesService],
})
export class ReportesModule {}