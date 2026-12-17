import {
  Controller,
  Get,
  Param,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';
import { ReportesService } from './reportes.service';
interface RequestConUsuario extends Request {
  user: {
    id: number;
    correo: string;
    rolId: number;
    rol: string;
  };
}

@Controller('reportes')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ReportesController {
  constructor(
    private readonly reportesService: ReportesService,
  ) {}

  @Get('pacientes/:id/pdf')
  @RequierePermisos('reportes.ver_propios')
  async generarReportePaciente(
    @Req() req: RequestConUsuario,
    @Param('id', ParseIntPipe) pacienteId: number,
    @Res({ passthrough: true }) res: any,
  ): Promise<StreamableFile> {
    const pdf = await this.reportesService.generarReportePaciente(
      req.user.id,
      pacienteId,
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="ficha-paciente-${pacienteId}.pdf"`,
    });
    return new StreamableFile(pdf);
  }

  @Get('historial-clinico/:pacienteId/pdf')
  @RequierePermisos('reportes.ver_propios')
  async generarHistorialClinico(
    @Req() req: RequestConUsuario,
    @Param('pacienteId', ParseIntPipe) pacienteId: number,
    @Res({ passthrough: true }) res: any,
  ): Promise<StreamableFile> {
    const pdf = await this.reportesService.generarHistorialClinico(
      req.user.id,
      pacienteId,
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="historial-clinico-${pacienteId}.pdf"`,
    });
    return new StreamableFile(pdf);
  }

  @Get('citas/pdf')
  @RequierePermisos('reportes.ver_propios')
  async generarReporteCitas(
    @Req() req: RequestConUsuario,
    @Query('fechaInicio') fechaInicio: string,
    @Query('fechaFin') fechaFin: string,
    @Res({ passthrough: true }) res: any,
  ): Promise<StreamableFile> {
    const pdf = await this.reportesService.generarReporteCitas(
      req.user.id,
      fechaInicio,
      fechaFin,
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="reporte-citas.pdf"',
    });
    return new StreamableFile(pdf);
  }
}