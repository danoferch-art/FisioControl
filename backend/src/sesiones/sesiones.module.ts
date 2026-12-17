import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sesion } from '../database/entities/sesion.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Cita } from '../database/entities/cita.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { RolPermiso } from '../database/entities/rol-permiso.entity';
import { SesionesService } from './sesiones.service';
import { SesionesController } from './sesiones.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sesion,
      PacienteTratamiento,
      Cita,
      Fisioterapeuta,
      Usuario,
      RolPermiso,
    ]),
    AuthModule,
  ],
  controllers: [SesionesController],
  providers: [SesionesService],
  exports: [SesionesService],
})
export class SesionesModule {}