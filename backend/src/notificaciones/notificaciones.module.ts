import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notificacion } from '../database/entities/notificacion.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Cita } from '../database/entities/cita.entity';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { NotificacionesController } from './notificaciones.controller';
import { NotificacionesService } from './notificaciones.service';
import { RecordatoriosService } from './recordatorios.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notificacion,
      Fisioterapeuta,
      Cita,
    ]),
    DatabaseModule,
    AuthModule,
  ],
  controllers: [NotificacionesController],
  providers: [NotificacionesService, RecordatoriosService],
  exports: [NotificacionesService],
})
export class NotificacionesModule {}