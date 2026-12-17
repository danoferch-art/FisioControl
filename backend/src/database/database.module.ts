import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from './entities/rol.entity';
import { Permiso } from './entities/permiso.entity';
import { RolPermiso } from './entities/rol-permiso.entity';
import { Usuario } from './entities/usuario.entity';
import { Consultorio } from './entities/consultorio.entity';
import { Fisioterapeuta } from './entities/fisioterapeuta.entity';
import { Paciente } from './entities/paciente.entity';
import { AntecedenteMedico } from './entities/antecedente-medico.entity';
import { Evaluacion } from './entities/evaluacion.entity';
import { Cita } from './entities/cita.entity';
import { Tratamiento } from './entities/tratamiento.entity';
import { PacienteTratamiento } from './entities/paciente-tratamiento.entity';
import { Sesion } from './entities/sesion.entity';
import { RegistroAcceso } from './entities/registro-acceso.entity';
import { RecuperacionPassword } from './entities/recuperacion-password.entity';
import { Configuracion } from './entities/configuracion.entity';
import { Notificacion } from './entities/notificacion.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Rol,
      Permiso,
      RolPermiso,
      Usuario,
      Consultorio,
      Fisioterapeuta,
      Paciente,
      AntecedenteMedico,
      Evaluacion,
      Cita,
      Tratamiento,
      PacienteTratamiento,
      Sesion,
      RegistroAcceso,
      RecuperacionPassword,
      Configuracion,
      Notificacion,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}