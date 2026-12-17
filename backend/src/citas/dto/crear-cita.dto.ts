import {
  IsInt,
  IsString,
  IsDateString,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
export class CrearCitaDto {
  @ApiProperty({
    description: 'ID del paciente al que corresponde la cita.',
    example: 1,
    minimum: 1,
  })
  @IsInt({
    message: 'El ID del paciente debe ser un número entero.',
  })
  @Min(1, {
    message: 'El ID del paciente no es válido.',
  })
  pacienteId!: number;

  @ApiProperty({
    description: 'Fecha y hora de inicio de la cita.',
    example: '2026-12-20T10:00:00.000Z',
    format: 'date-time',
  })
  @IsDateString(
    {},
    {
      message: 'La fecha y hora de inicio no son válidas.',
    },
  )
  fechaHoraInicio!: string;

  @ApiProperty({
    description: 'Fecha y hora de finalización de la cita.',
    example: '2026-12-20T11:00:00.000Z',
    format: 'date-time',
  })
  @IsDateString(
    {},
    {
      message: 'La fecha y hora de finalización no son válidas.',
    },
  )
  fechaHoraFin!: string;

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