import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../database/entities/usuario.entity';
import { RecuperacionPassword } from '../database/entities/recuperacion-password.entity';
import { CorreoModule } from '../correo/correo.module';
import { RecuperacionPasswordController } from './recuperacion-password.controller';
import { RecuperacionPasswordService } from './recuperacion-password.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      RecuperacionPassword,
    ]),
    CorreoModule,
  ],
  controllers: [RecuperacionPasswordController],
  providers: [RecuperacionPasswordService],
  exports: [RecuperacionPasswordService],
})
export class RecuperacionPasswordModule {}