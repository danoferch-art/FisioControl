import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cita } from '../database/entities/cita.entity';
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { CitasController } from './cita.controller';
import { CitasService } from './citas.service';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    TypeOrmModule.forFeature([
      Cita,
      Paciente,
      Fisioterapeuta,
    ]),
  ],
  controllers: [CitasController],
  providers: [CitasService],
  exports: [CitasService],
})
export class CitasModule {}