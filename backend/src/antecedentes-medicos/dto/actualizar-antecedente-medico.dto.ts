import {
  IsOptional,
  IsString,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';
export class ActualizarAntecedenteMedicoDto {
  @IsOptional()
  @IsString()
  @MaxLength(80, {
    message: 'El tipo no debe superar los 80 caracteres',
  })
  tipo?: string | null;
  @IsOptional()
  @IsString()
  @IsNotEmpty({
    message: 'La descripción no puede estar vacía',
  })
  descripcion?: string;
}