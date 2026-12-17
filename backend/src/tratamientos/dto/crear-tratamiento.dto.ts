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
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
export class CrearTratamientoDto {
  @ApiProperty({
    description: 'Nombre del tratamiento.',
    example: 'Masoterapia',
    maxLength: 150,
  })
  @IsString({
    message: 'El nombre debe ser un texto válido.',
  })
  @IsNotEmpty({
    message: 'El nombre del tratamiento es obligatorio.',
  })
  @MaxLength(150, {
    message: 'El nombre no debe superar los 150 caracteres.',
  })
  nombre!: string;

  @ApiPropertyOptional({
    description: 'Descripción del tratamiento.',
    example: 'Técnica terapéutica mediante masajes para aliviar tensiones musculares.',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: 'La descripción debe ser un texto válido.',
  })
  descripcion?: string | null;

  @ApiPropertyOptional({
    description: 'Duración estimada del tratamiento en minutos.',
    example: 45,
    minimum: 1,
    maximum: 65535,
    nullable: true,
  })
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

  @ApiPropertyOptional({
    description: 'Recomendaciones para realizar el tratamiento.',
    example: 'Realizar ejercicios de estiramiento después de cada sesión.',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: 'Las recomendaciones deben ser un texto válido.',
  })
  recomendaciones?: string | null;

  @ApiPropertyOptional({
    description: 'Indica si el tratamiento se encuentra activo.',
    example: true,
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean({
    message: 'El estado debe ser verdadero o falso.',
  })
  activo?: boolean;
}