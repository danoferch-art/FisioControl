import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cita } from '../database/entities/cita.entity';
import { Sesion } from '../database/entities/sesion.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { RolPermiso } from '../database/entities/rol-permiso.entity';
import { AuthModule } from '../auth/auth.module';
import { EstadisticasController } from './estadisticas.controller';
import { EstadisticasService } from './estadisticas.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cita,
      Sesion,
      Paciente,
      Fisioterapeuta,
      PacienteTratamiento,
      Usuario,
      RolPermiso,
    ]),
    AuthModule,
  ],
  controllers: [EstadisticasController],
  providers: [EstadisticasService],
  exports: [EstadisticasService],
})
export class EstadisticasModule {}