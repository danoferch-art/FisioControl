import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { AntecedentesMedicosController } from './antecedentes-medicos.controller';
import { AntecedentesMedicosService } from './antecedentes-medicos.service';
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
  ],
  controllers: [AntecedentesMedicosController],
  providers: [AntecedentesMedicosService],
})
export class AntecedentesMedicosModule {}