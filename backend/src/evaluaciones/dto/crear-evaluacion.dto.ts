import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
export class CrearEvaluacionDto {
  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @Min(1, { message: 'El ID del paciente no es válido' })
  pacienteId!: number;
  @IsOptional()
  @IsString()
  motivoConsulta?: string | null;
  @IsOptional()
  @IsString()
  diagnostico?: string | null;
  @IsOptional()
  @IsString()
  evaluacionFisica?: string | null;
  @IsOptional()
  @IsString()
  observaciones?: string | null;
}