import {
  IsOptional,
  IsString,
  IsDateString,
  IsIn,
  MaxLength,
} from 'class-validator';
import {
  ApiPropertyOptional,
} from '@nestjs/swagger';
export class ActualizarCitaDto {
  @ApiPropertyOptional({
    description: 'Fecha y hora de inicio de la cita.',
    example: '2026-12-20T10:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message: 'La fecha y hora de inicio no son válidas.',
    },
  )
  fechaHoraInicio?: string;

  @ApiPropertyOptional({
    description: 'Fecha y hora de finalización de la cita.',
    example: '2026-12-20T11:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message: 'La fecha y hora de finalización no son válidas.',
    },
  )
  fechaHoraFin?: string;

  @ApiPropertyOptional({
    description: 'Estado actual de la cita.',
    example: 'confirmada',
    enum: [
      'pendiente',
      'confirmada',
      'completada',
      'cancelada',
      'no_asistio',
    ],
  })
  @IsOptional()
  @IsIn(
    [
      'pendiente',
      'confirmada',
      'completada',
      'cancelada',
      'no_asistio',
    ],
    {
      message: 'El estado de la cita no es válido.',
    },
  )
  estado?:
    | 'pendiente'
    | 'confirmada'
    | 'completada'
    | 'cancelada'
    | 'no_asistio';

  @ApiPropertyOptional({
    description: 'Motivo de la cita.',
    example: 'Dolor lumbar',
    maxLength: 255,
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: 'El motivo debe ser un texto válido.',
  })
  @MaxLength(255, {
    message: 'El motivo no debe superar los 255 caracteres.',
  })
  motivo?: string | null;

  @ApiPropertyOptional({
    description: 'Observaciones adicionales sobre la cita.',
    example: 'El paciente presenta molestias al caminar.',
    maxLength: 2000,
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: 'Las observaciones deben ser un texto válido.',
  })
  @MaxLength(2000, {
    message: 'Las observaciones no deben superar los 2000 caracteres.',
  })
  observaciones?: string | null;
}