import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Consultorio } from '../database/entities/consultorio.entity';
import { Usuario } from '../database/entities/usuario.entity';
import { AuthModule } from '../auth/auth.module';
import { FisioterapeutasController } from './fisioterapeutas.controller';
import { FisioterapeutasService } from './fisioterapeutas.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Fisioterapeuta,
      Consultorio,
      Usuario,
    ]),
    AuthModule,
  ],
  controllers: [FisioterapeutasController],
  providers: [FisioterapeutasService],
  exports: [FisioterapeutasService],
})
export class FisioterapeutasModule {}