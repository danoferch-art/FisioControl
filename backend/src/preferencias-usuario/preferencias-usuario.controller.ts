import {
  Controller,
  Get,
  Patch,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PreferenciasUsuarioService } from './preferencias-usuario.service';
import { ActualizarPreferenciasDto } from './dto/actualizar-preferencias.dto';

@Controller('preferencias')
@UseGuards(JwtAuthGuard)
export class PreferenciasUsuarioController {
  constructor(
    private readonly preferenciasService: PreferenciasUsuarioService,
  ) {}

  @Get()
  obtener(@Req() req: Request) {
    const usuarioId = (req as any).user.id;
    return this.preferenciasService.obtenerPreferencias(usuarioId);
  }
  @Patch()
  actualizar(
    @Req() req: Request,
    @Body() dto: ActualizarPreferenciasDto,
  ) {
    const usuarioId = (req as any).user.id;
    return this.preferenciasService.actualizarPreferencias(
      usuarioId,
      dto,
    );
  }
}