import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ConfiguracionesService } from './configuraciones.service';
import { CrearConfiguracionDto } from './dto/crear-configuracion.dto';
import { ActualizarConfiguracionDto } from './dto/actualizar-configuracion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';
@Controller('configuraciones')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ConfiguracionesController {
  constructor(
    private readonly configuracionesService: ConfiguracionesService,
  ) {}

  @Post()
  @RequierePermisos('configuracion.gestionar')
  crear(@Body() dto: CrearConfiguracionDto) {
    return this.configuracionesService.crear(dto);
  }

  @Get()
  @RequierePermisos('configuracion.gestionar')
  listar() {
    return this.configuracionesService.listar();
  }

  @Get(':id')
  @RequierePermisos('configuracion.gestionar')
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.configuracionesService.obtenerPorId(id);
  }

  @Patch(':id')
  @RequierePermisos('configuracion.gestionar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarConfiguracionDto,
  ) {
    return this.configuracionesService.actualizar(id, dto);
  }

  @Delete(':id')
  @RequierePermisos('configuracion.gestionar')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.configuracionesService.eliminar(id);
  }
}