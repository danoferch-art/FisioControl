import {
  Controller,
  Get,
  Patch,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import type{ Request } from 'express';
import { FisioterapeutasService } from './fisioterapeutas.service';
import { ActualizarFisioterapeutaDto } from './dto/actualizar-fisioterapeuta.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
interface RequestAutenticado extends Request {
  user: {
    id: number;
  };
}
@Controller('fisioterapeutas')
@UseGuards(JwtAuthGuard)
export class FisioterapeutasController {
  constructor(
    private readonly fisioterapeutasService: FisioterapeutasService,
  ) {}

  @Get('perfil')
  obtenerPerfil(@Req() req: RequestAutenticado) {
    return this.fisioterapeutasService.obtenerPerfil(req.user.id);
  }

  @Patch('perfil')
  actualizarPerfil(
    @Req() req: RequestAutenticado,
    @Body() dto: ActualizarFisioterapeutaDto,
  ) {
    return this.fisioterapeutasService.actualizarPerfil(
      req.user.id,
      dto,
    );
  }
}