import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Configuracion } from '../database/entities/configuracion.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { RolPermiso } from '../database/entities/rol-permiso.entity';
import { AuthModule } from '../auth/auth.module';
import { ConfiguracionesController } from './configuraciones.controller';
import { ConfiguracionesService } from './configuraciones.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Configuracion,
      Usuario,
      RolPermiso,
    ]),
    AuthModule,
  ],
  controllers: [ConfiguracionesController],
  providers: [ConfiguracionesService],
  exports: [ConfiguracionesService],
})
export class ConfiguracionesModule {}