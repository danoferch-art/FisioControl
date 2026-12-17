import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CitasService } from './citas.service';
import { CrearCitaDto } from './dto/crear-cita.dto';
import { ActualizarCitaDto } from './dto/actualizar-cita.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';

@ApiTags('Citas')
@ApiBearerAuth()
@Controller('citas')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class CitasController {
  constructor(
    private readonly citasService: CitasService,
  ) {}

  @Post()
  @RequierePermisos('citas.crear')
  @ApiOperation({
    summary: 'Registrar una nueva cita',
    description: 'Registra una cita para un paciente del fisioterapeuta autenticado.',
  })
  @ApiBody({ type: CrearCitaDto })
  @ApiResponse({ status: 201, description: 'Cita registrada correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos de la cita inválidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para crear citas.' })
  crear(
    @Req() req: any,
    @Body() dto: CrearCitaDto,
  ) {
    return this.citasService.crear(req.user.id, dto);
  }

  @Get()
  @RequierePermisos('citas.ver')
  @ApiOperation({
    summary: 'Listar citas',
    description: 'Obtiene las citas correspondientes al fisioterapeuta autenticado.',
  })
  @ApiResponse({ status: 200, description: 'Listado de citas obtenido correctamente.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar citas.' })
  listar(@Req() req: any) {
    return this.citasService.listar(req.user.id);
  }

  @Get(':id')
  @RequierePermisos('citas.ver')
  @ApiOperation({
    summary: 'Obtener una cita por ID',
    description: 'Obtiene los detalles de una cita perteneciente al fisioterapeuta autenticado.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador de la cita',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Cita encontrada correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar citas.' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  obtenerPorId(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.citasService.obtenerPorId(req.user.id, id);
  }

  @Patch(':id')
  @RequierePermisos('citas.editar')
  @ApiOperation({
    summary: 'Actualizar una cita',
    description: 'Actualiza los datos o el estado de una cita existente.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador de la cita',
    example: 1,
    type: Number,
  })
  @ApiBody({ type: ActualizarCitaDto })
  @ApiResponse({ status: 200, description: 'Cita actualizada correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o ID incorrecto.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para editar citas.' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  actualizar(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarCitaDto,
  ) {
    return this.citasService.actualizar(req.user.id, id, dto);
  }
}