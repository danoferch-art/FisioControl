import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Tratamiento } from '../database/entities/tratamiento.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { PacienteTratamientosController } from './paciente-tratamientos.controller';
import { PacienteTratamientosService } from './paciente-tratamientos.service';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    TypeOrmModule.forFeature([
      PacienteTratamiento,
      Paciente,
      Tratamiento,
      Fisioterapeuta,
    ]),
  ],
  controllers: [PacienteTratamientosController],
  providers: [PacienteTratamientosService],
  exports: [PacienteTratamientosService],
})
export class PacienteTratamientosModule {}