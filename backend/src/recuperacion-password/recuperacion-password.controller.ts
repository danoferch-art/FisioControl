import { Body, Controller, Post } from '@nestjs/common';
import { RecuperacionPasswordService } from './recuperacion-password.service';
import { SolicitarRecuperacionDto } from './dto/solicitar-recuperacion.dto';
import { RestablecerPasswordDto } from './dto/restablecer-password.dto';

@Controller('recuperacion-password')
export class RecuperacionPasswordController {
  constructor(
    private readonly recuperacionPasswordService: RecuperacionPasswordService,
  ) {}

  @Post('solicitar')
  async solicitarRecuperacion(
    @Body() solicitarRecuperacionDto: SolicitarRecuperacionDto,
  ) {
    return this.recuperacionPasswordService.solicitarRecuperacion(
      solicitarRecuperacionDto.correo,
    );
  }

  @Post('restablecer')
  async restablecerPassword(
    @Body() restablecerPasswordDto: RestablecerPasswordDto,
  ) {
    return this.recuperacionPasswordService.restablecerPassword(
      restablecerPasswordDto.token,
      restablecerPasswordDto.nuevaPassword,
    );
  }
}