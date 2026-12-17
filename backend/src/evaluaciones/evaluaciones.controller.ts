import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import type { Request } from 'express';
import { EvaluacionesService } from './evaluaciones.service';
import { CrearEvaluacionDto } from './dto/crear-evaluacion.dto';
import { ActualizarEvaluacionDto } from './dto/actualizar-evaluacion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';
interface RequestConUsuario extends Request {
  user: {
    id: number;
    correo: string;
    rolId: number;
    rol: string;
  };
}
@Controller('evaluaciones')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EvaluacionesController {
  constructor(
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  @Post()
  @RequierePermisos('evaluaciones.gestionar')
  crear(
    @Req() request: RequestConUsuario,
    @Body() dto: CrearEvaluacionDto,
  ) {
    return this.evaluacionesService.crear(
      request.user.id,
      dto,
    );
  }

  @Get()
  @RequierePermisos('evaluaciones.gestionar')
  listar(
    @Req() request: RequestConUsuario,
  ) {
    return this.evaluacionesService.listar(
      request.user.id,
    );
  }

  @Get(':id')
  @RequierePermisos('evaluaciones.gestionar')
  obtenerUno(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.evaluacionesService.obtenerUno(
      request.user.id,
      id,
    );
  }

  @Patch(':id')
  @RequierePermisos('evaluaciones.gestionar')
  actualizar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarEvaluacionDto,
  ) {
    return this.evaluacionesService.actualizar(
      request.user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  @RequierePermisos('evaluaciones.gestionar')
  eliminar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.evaluacionesService.eliminar(
      request.user.id,
      id,
    );
  }
}