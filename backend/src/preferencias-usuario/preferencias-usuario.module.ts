import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreferenciaUsuario } from '../database/entities/preferencia-usuario.entity';
import { AuthModule } from '../auth/auth.module';
import { PreferenciasUsuarioController } from './preferencias-usuario.controller';
import { PreferenciasUsuarioService } from './preferencias-usuario.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PreferenciaUsuario]),
    AuthModule,
  ],
  controllers: [PreferenciasUsuarioController],
  providers: [PreferenciasUsuarioService],
  exports: [PreferenciasUsuarioService],
})
export class PreferenciasUsuarioModule {}