import {
  IsString,
  IsOptional,
  IsDateString,
  IsIn,
} from 'class-validator';
export class ActualizarPacienteTratamientoDto {
  @IsOptional()
  @IsDateString(
    { strict: true },
    {
      message: 'La fecha de inicio debe ser una fecha válida.',
    },
  )
  fechaInicio?: string;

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