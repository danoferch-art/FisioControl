import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { Request } from 'express';
import { PacienteTratamientosService } from './paciente-tratamientos.service';
import { CrearPacienteTratamientoDto } from './dto/crear-paciente-tratamiento.dto';
import { ActualizarPacienteTratamientoDto } from './dto/actualizar-paciente-tratamiento.dto';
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
@Controller('paciente-tratamientos')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class PacienteTratamientosController {
  constructor(
    private readonly pacienteTratamientosService: PacienteTratamientosService,
  ) {}

  @Post()
  @RequierePermisos('tratamientos.gestionar')
  crear(
    @Req() req: RequestConUsuario,
    @Body() dto: CrearPacienteTratamientoDto,
  ) {
    return this.pacienteTratamientosService.crear(
      req.user.id,
      dto,
    );
  }

  @Get()
  @RequierePermisos('tratamientos.ver')
  listar(@Req() req: RequestConUsuario) {
    return this.pacienteTratamientosService.listar(
      req.user.id,
    );
  }

  @Get(':id')
  @RequierePermisos('tratamientos.ver')
  obtenerUno(
    @Req() req: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacienteTratamientosService.obtenerUno(
      req.user.id,
      id,
    );
  }

  @Patch(':id')
  @RequierePermisos('tratamientos.gestionar')
  actualizar(
    @Req() req: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarPacienteTratamientoDto,
  ) {
    return this.pacienteTratamientosService.actualizar(
      req.user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  @RequierePermisos('tratamientos.gestionar')
  eliminar(
    @Req() req: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacienteTratamientosService.eliminar(
      req.user.id,
      id,
    );
  }
}