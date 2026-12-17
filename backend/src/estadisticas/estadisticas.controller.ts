import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { Request } from 'express';
import { EstadisticasService } from './estadisticas.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';
interface RequestConUsuario extends Request {
  user: {
    id: number;
    rolId: number;
    rol: string;
  };
}
@Controller('estadisticas')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadisticasController {
  constructor(
    private readonly estadisticasService: EstadisticasService,
  ) {}

  @Get('resumen')
  @RequierePermisos('dashboard.ver')
  obtenerResumen(@Req() req: RequestConUsuario) {
    return this.estadisticasService.obtenerResumen(req.user.id);
  }

  @Get('citas-por-mes')
  @RequierePermisos('dashboard.ver')
  obtenerCitasPorMes(
    @Req() req: RequestConUsuario,
    @Query(
      'anio',
      new DefaultValuePipe(new Date().getFullYear()),
      ParseIntPipe,
    )
    anio: number,
  ) {
    return this.estadisticasService.obtenerCitasPorMes(
      req.user.id,
      anio,
    );
  }

  @Get('sesiones-por-mes')
  @RequierePermisos('dashboard.ver')
  obtenerSesionesPorMes(
    @Req() req: RequestConUsuario,
    @Query(
      'anio',
      new DefaultValuePipe(new Date().getFullYear()),
      ParseIntPipe,
    )
    anio: number,
  ) {
    return this.estadisticasService.obtenerSesionesPorMes(
      req.user.id,
      anio,
    );
  }

  @Get('pacientes-por-mes')
  @RequierePermisos('dashboard.ver')
  obtenerPacientesPorMes(
    @Req() req: RequestConUsuario,
    @Query(
      'anio',
      new DefaultValuePipe(new Date().getFullYear()),
      ParseIntPipe,
    )
    anio: number,
  ) {
    return this.estadisticasService.obtenerPacientesPorMes(
      req.user.id,
      anio,
    );
  }

  @Get('tipos-tratamiento')
  @RequierePermisos('dashboard.ver')
  obtenerTiposTratamiento(@Req() req: RequestConUsuario) {
    return this.estadisticasService.obtenerTiposTratamiento(
      req.user.id,
    );
  }
}