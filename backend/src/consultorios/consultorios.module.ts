import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consultorio } from '../database/entities/consultorio.entity';
import { AuthModule } from '../auth/auth.module';
import { ConsultoriosController } from './consultorios.controller';
import { ConsultoriosService } from './consultorios.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([Consultorio]),
    AuthModule,
  ],
  controllers: [ConsultoriosController],
  providers: [ConsultoriosService],
  exports: [ConsultoriosService],
})
export class ConsultoriosModule {}