import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroAcceso } from '../database/entities/registro-acceso.entity';
import { AuthModule } from '../auth/auth.module';
import { RegistrosAccesoController } from './registros-acceso.controller';
import { RegistrosAccesoService } from './registros-acceso.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([RegistroAcceso]),
    AuthModule,
  ],
  controllers: [RegistrosAccesoController],
  providers: [RegistrosAccesoService],
  exports: [RegistrosAccesoService],
})
export class RegistrosAccesoModule {}