import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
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
import { TratamientosService } from './tratamientos.service';
import { CrearTratamientoDto } from './dto/crear-tratamiento.dto';
import { ActualizarTratamientoDto } from './dto/actualizar-tratamiento.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermisosGuard } from '../auth/guards/permisos.guard';
import { RequierePermisos } from '../auth/decorators/requiere-permisos.decorator';

@ApiTags('Tratamientos')
@ApiBearerAuth()
@Controller('tratamientos')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TratamientosController {
  constructor(
    private readonly tratamientosService: TratamientosService,
  ) {}

  @Post()
  @RequierePermisos('tratamientos.gestionar')
  @ApiOperation({
    summary: 'Registrar un nuevo tratamiento',
    description: 'Registra un nuevo tratamiento en el sistema.',
  })
  @ApiBody({ type: CrearTratamientoDto })
  @ApiResponse({ status: 201, description: 'Tratamiento registrado correctamente.' })
  @ApiResponse({ status: 400, description: 'Los datos proporcionados no son válidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para gestionar tratamientos.' })
  crear(@Body() dto: CrearTratamientoDto) {
    return this.tratamientosService.crear(dto);
  }

  @Get()
  @RequierePermisos('tratamientos.ver')
  @ApiOperation({
    summary: 'Listar tratamientos',
    description: 'Obtiene el listado de tratamientos registrados.',
  })
  @ApiResponse({ status: 200, description: 'Listado de tratamientos obtenido correctamente.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar tratamientos.' })
  listar() {
    return this.tratamientosService.listar();
  }

  @Get(':id')
  @RequierePermisos('tratamientos.ver')
  @ApiOperation({
    summary: 'Obtener un tratamiento por ID',
    description: 'Busca un tratamiento específico mediante su identificador.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del tratamiento',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Tratamiento encontrado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para consultar tratamientos.' })
  @ApiResponse({ status: 404, description: 'Tratamiento no encontrado.' })
  obtenerPorId(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.tratamientosService.obtenerPorId(id);
  }

  @Patch(':id')
  @RequierePermisos('tratamientos.gestionar')
  @ApiOperation({
    summary: 'Actualizar un tratamiento',
    description: 'Modifica la información de un tratamiento existente.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del tratamiento',
    example: 1,
    type: Number,
  })
  @ApiBody({ type: ActualizarTratamientoDto })
  @ApiResponse({ status: 200, description: 'Tratamiento actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Los datos o el ID no son válidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para gestionar tratamientos.' })
  @ApiResponse({ status: 404, description: 'Tratamiento no encontrado.' })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarTratamientoDto,
  ) {
    return this.tratamientosService.actualizar(id, dto);
  }

  @Delete(':id')
  @RequierePermisos('tratamientos.gestionar')
  @ApiOperation({
    summary: 'Eliminar un tratamiento',
    description: 'Realiza la eliminación lógica del tratamiento, conservando su registro en la base de datos.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador del tratamiento',
    example: 1,
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Tratamiento eliminado lógicamente correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'No tiene permisos para gestionar tratamientos.' })
  @ApiResponse({ status: 404, description: 'Tratamiento no encontrado.' })
  eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.tratamientosService.eliminar(id);
  }
}