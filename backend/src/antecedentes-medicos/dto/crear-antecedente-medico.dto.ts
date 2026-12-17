import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
export class CrearAntecedenteMedicoDto {
  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @Min(1, { message: 'El ID del paciente no es válido' })
  pacienteId!: number;
  @IsOptional()
  @IsString()
  @MaxLength(80, {
    message: 'El tipo no debe superar los 80 caracteres',
  })
  tipo?: string;
  @IsString()
  @IsNotEmpty({
    message: 'La descripción del antecedente es obligatoria',
  })
  descripcion!: string;
}