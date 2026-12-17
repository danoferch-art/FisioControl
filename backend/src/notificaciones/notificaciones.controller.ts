import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotificacionesService } from './notificaciones.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';
@Controller('notificaciones')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class NotificacionesController {
  constructor(
    private readonly notificacionesService: NotificacionesService,
  ) {}
  @Get()
  @RequierePermisos('dashboard.ver')
  listar(@Req() req: any) {
    return this.notificacionesService.listar(req.user.id);
  }
  @Get('no-leidas')
  @RequierePermisos('dashboard.ver')
  listarNoLeidas(@Req() req: any) {
    return this.notificacionesService.listarNoLeidas(req.user.id);
  }
  @Get('contador')
  @RequierePermisos('dashboard.ver')
  contarNoLeidas(@Req() req: any) {
    return this.notificacionesService.contarNoLeidas(req.user.id);
  }
  @Patch('leer-todas')
  @RequierePermisos('dashboard.ver')
  marcarTodasLeidas(@Req() req: any) {
    return this.notificacionesService.marcarTodasLeidas(req.user.id);
  }
  @Patch(':id/leida')
  @RequierePermisos('dashboard.ver')
  marcarLeida(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificacionesService.marcarLeida(req.user.id, id);
  }
  @Delete(':id')
  @RequierePermisos('dashboard.ver')
  eliminar(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificacionesService.eliminar(req.user.id, id);
  }
}