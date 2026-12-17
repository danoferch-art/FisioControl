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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { PacientesService } from './pacientes.service';
import { CrearPacienteDto } from './dto/crear-paciente.dto';
import { ActualizarPacienteDto } from './dto/actualizar-paciente.dto';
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
@ApiTags('Pacientes')
@ApiBearerAuth()
@Controller('pacientes')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class PacientesController {
  constructor(
    private readonly pacientesService: PacientesService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Registrar un paciente',
    description: 'Registra un nuevo paciente asociado al fisioterapeuta autenticado.',
  })
  @ApiBody({ type: CrearPacienteDto })
  @ApiResponse({ status: 201, description: 'Paciente registrado correctamente.' })
  @ApiResponse({ status: 400, description: 'Los datos proporcionados no son válidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para registrar pacientes.' })
  @RequierePermisos('pacientes.crear')
  crear(
    @Req() request: RequestConUsuario,
    @Body() dto: CrearPacienteDto,
  ) {
    return this.pacientesService.crear(
      request.user.id,
      dto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Listar pacientes',
    description: 'Obtiene los pacientes activos e inactivos del fisioterapeuta autenticado.',
  })
  @ApiResponse({ status: 200, description: 'Listado de pacientes obtenido correctamente.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar pacientes.' })
  @RequierePermisos('pacientes.ver')
  listar(
    @Req() request: RequestConUsuario,
  ) {
    return this.pacientesService.listar(
      request.user.id,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener un paciente por ID',
    description: 'Obtiene los datos de un paciente perteneciente al fisioterapeuta autenticado.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del paciente',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Paciente encontrado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar pacientes.' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  @RequierePermisos('pacientes.ver')
  obtenerUno(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacientesService.obtenerUno(
      request.user.id,
      id,
    );
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar un paciente',
    description: 'Actualiza los datos personales y clínicos de un paciente.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del paciente',
    example: 1,
    type: Number,
  })
  @ApiBody({ type: ActualizarPacienteDto })
  @ApiResponse({ status: 200, description: 'Paciente actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Los datos o el ID no son válidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para editar pacientes.' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  @RequierePermisos('pacientes.editar')
  actualizar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarPacienteDto,
  ) {
    return this.pacientesService.actualizar(
      request.user.id,
      id,
      dto,
    );
  }

  @Patch(':id/desactivar')
  @ApiOperation({
    summary: 'Desactivar un paciente',
    description: 'Desactiva al paciente sin eliminar su información del sistema.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del paciente',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Paciente desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para desactivar pacientes.' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  @RequierePermisos('pacientes.eliminar')
  desactivar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacientesService.desactivar(
      request.user.id,
      id,
    );
  }

  @Patch(':id/activar')
  @ApiOperation({
    summary: 'Reactivar un paciente',
    description: 'Vuelve a activar un paciente previamente desactivado.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del paciente',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Paciente reactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para reactivar pacientes.' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  @RequierePermisos('pacientes.editar')
  activar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacientesService.activar(
      request.user.id,
      id,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar un paciente',
    description: 'Realiza la eliminación lógica del paciente, conservando su información clínica en la base de datos.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del paciente',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Paciente eliminado lógicamente correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para eliminar pacientes.' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  @RequierePermisos('pacientes.eliminar')
  eliminar(
    @Req() request: RequestConUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pacientesService.eliminar(
      request.user.id,
      id,
    );
  }
}