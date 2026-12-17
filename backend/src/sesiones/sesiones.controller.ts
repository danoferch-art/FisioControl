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
import { SesionesService } from './sesiones.service';
import { CrearSesionDto } from './dto/crear-sesion.dto';
import { ActualizarSesionDto } from './dto/actualizar-sesion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';

@Controller('sesiones')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class SesionesController {
  constructor(
    private readonly sesionesService: SesionesService,
  ) {}

  @Post()
  @RequierePermisos('sesiones.gestionar')
  crear(
    @Req() req: any,
    @Body() dto: CrearSesionDto,
  ) {
    return this.sesionesService.crear(req.user.id, dto);
  }

  @Get()
  @RequierePermisos('sesiones.gestionar')
  listar(@Req() req: any) {
    return this.sesionesService.listar(req.user.id);
  }

  @Get(':id')
  @RequierePermisos('sesiones.gestionar')
  obtenerUno(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.sesionesService.obtenerUno(req.user.id, id);
  }

  @Patch(':id')
  @RequierePermisos('sesiones.gestionar')
  actualizar(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarSesionDto,
  ) {
    return this.sesionesService.actualizar(
      req.user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  @RequierePermisos('sesiones.gestionar')
  eliminar(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.sesionesService.eliminar(req.user.id, id);
  }
}