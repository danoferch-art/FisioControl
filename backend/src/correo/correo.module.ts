import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CorreoService } from './correo.service';
@Module({
  imports: [ConfigModule],
  providers: [CorreoService],
  exports: [CorreoService],
})
export class CorreoModule {}