import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RegistrosAccesoService } from './registros-acceso.service';
interface RequestAutenticado extends Request {
  user: {
    id: number;
  };
}

@Controller('registros-acceso')
@UseGuards(JwtAuthGuard)
export class RegistrosAccesoController {
  constructor(
    private readonly registrosAccesoService: RegistrosAccesoService,
  ) {}

  @Get('mis-registros')
  obtenerMisRegistros(
    @Req() req: RequestAutenticado,
    @Query('pagina') pagina?: string,
    @Query('limite') limite?: string,
  ) {
    return this.registrosAccesoService.obtenerMisRegistros(
      req.user.id,
      Number(pagina) || 1,
      Number(limite) || 20,
    );
  }
}