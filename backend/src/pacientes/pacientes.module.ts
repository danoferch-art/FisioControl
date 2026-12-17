import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { PacientesController } from './pacientes.controller';
import { PacientesService } from './pacientes.service';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
  ],
  controllers: [PacientesController],
  providers: [PacientesService],
})
export class PacientesModule {}