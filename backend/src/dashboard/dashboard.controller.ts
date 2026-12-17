import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DashboardService } from './dashboard.service';
interface UsuarioAutenticado {
  id: number;
  correo: string;
  rolId: number;
  rol: string;
}
interface RequestAutenticado {
  user: UsuarioAutenticado;
}
@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
  ) {}
  @Get('resumen')
  obtenerResumen(@Req() request: RequestAutenticado) {
    return this.dashboardService.obtenerResumen(
      request.user.id,
    );
  }
}