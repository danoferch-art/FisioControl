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
import { AntecedentesMedicosService } from './antecedentes-medicos.service';
import { CrearAntecedenteMedicoDto } from './dto/crear-antecedente-medico.dto';
import { ActualizarAntecedenteMedicoDto } from './dto/actualizar-antecedente-medico.dto';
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

@Controller('antecedentes-medicos')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class AntecedentesMedicosController {
  constructor(
    private readonly antecedentesMedicosService: AntecedentesMedicosService,
  ) {}
  //registrar antecedente medico
  @Post()
  @RequierePermisos('pacientes.editar')
  crear(
    @Req() request: RequestConUsuario,
    @Body() dto: CrearAntecedenteMedicoDto,
  ) {
    return this.antecedentesMedicosService.crear(
      request.user.id,
      dto,
    );
  }
  //listar antecedentes medicos propios
  @Get()
  @RequierePermisos('pacientes.ver')
  listar(
    @Req() request: RequestConUsuario,
  ) {
    return this.antecedentesMedicosService.listar(
      request.user.id,
    );
  }
  // obtener un antecedente médico
  @Get(':id')
  @RequierePermisos('pacientes.ver')
  obtenerUno(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.antecedentesMedicosService.obtenerUno(
      request.user.id,
      id,
    );
  }
  //actualizar antecedente médico
  @Patch(':id')
  @RequierePermisos('pacientes.editar')
  actualizar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarAntecedenteMedicoDto,
  ) {
    return this.antecedentesMedicosService.actualizar(
      request.user.id,
      id,
      dto,
    );
  }
  // eliminar antecedente médico
  @Delete(':id')
  @RequierePermisos('pacientes.editar')
  eliminar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.antecedentesMedicosService.eliminar(
      request.user.id,
      id,
    );
  }
}