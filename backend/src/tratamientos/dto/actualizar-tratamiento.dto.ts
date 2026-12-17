import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
export class ActualizarTratamientoDto {
  @IsOptional()
  @IsString({
    message: 'El nombre debe ser un texto válido.',
  })
  @IsNotEmpty({
    message: 'El nombre no puede estar vacío.',
  })
  @MaxLength(150, {
    message: 'El nombre no debe superar los 150 caracteres.',
  })
  nombre?: string;

  @IsOptional()
  @IsString({
    message: 'La descripción debe ser un texto válido.',
  })
  descripcion?: string | null;

  @IsOptional()
  @IsInt({
    message: 'La duración debe ser un número entero.',
  })
  @Min(1, {
    message: 'La duración debe ser como mínimo 1 minuto.',
  })
  @Max(65535, {
    message: 'La duración supera el límite permitido.',
  })
  duracionMinutos?: number | null;

  @IsOptional()
  @IsString({
    message: 'Las recomendaciones deben ser un texto válido.',
  })
  recomendaciones?: string | null;

  @IsOptional()
  @IsBoolean({
    message: 'El estado debe ser verdadero o falso.',
  })
  activo?: boolean;
}