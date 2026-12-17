import {
  IsOptional,
  IsString,
} from 'class-validator';
export class ActualizarEvaluacionDto {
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