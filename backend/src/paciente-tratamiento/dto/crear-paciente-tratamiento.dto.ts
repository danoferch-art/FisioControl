import {
  IsInt,
  IsString,
  IsOptional,
  IsDateString,
  IsIn,
  Min,
  MaxLength,
} from 'class-validator';
export class CrearPacienteTratamientoDto {
  @IsInt({
    message: 'El paciente debe ser un identificador válido.',
  })
  @Min(1, {
    message: 'Debes seleccionar un paciente.',
  })
  pacienteId!: number;

  @IsInt({
    message: 'El tratamiento debe ser un identificador válido.',
  })
  @Min(1, {
    message: 'Debes seleccionar un tratamiento.',
  })
  tratamientoId!: number;

  @IsDateString(
    { strict: true },
    {
      message: 'La fecha de inicio debe ser una fecha válida.',
    },
  )
  fechaInicio!: string;

  @IsOptional()
  @IsDateString(
    { strict: true },
    {
      message: 'La fecha de finalización debe ser válida.',
    },
  )
  fechaFin?: string | null;

  @IsOptional()
  @IsIn(
    ['planificado', 'en_curso', 'finalizado', 'suspendido'],
    {
      message: 'El estado seleccionado no es válido.',
    },
  )
  estado?: 'planificado' | 'en_curso' | 'finalizado' | 'suspendido';

  @IsOptional()
  @IsString({
    message: 'Los objetivos deben ser un texto válido.',
  })
  objetivos?: string | null;

  @IsOptional()
  @IsString({
    message: 'Las observaciones deben ser un texto válido.',
  })
  observaciones?: string | null;
}