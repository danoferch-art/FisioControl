import {
  IsInt,
  IsOptional,
  IsDateString,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';
export class CrearSesionDto {
  @IsInt()
  @Min(1)
  pacienteTratamientoId!: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  citaId?: number | null;

  @IsOptional()
  @IsDateString()
  fechaSesion?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  numeroSesion?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  procedimientos?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  observaciones?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  evolucion?: string | null;
}