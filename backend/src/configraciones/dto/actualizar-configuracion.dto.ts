import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
export class ActualizarConfiguracionDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  clave?: string;
  @IsOptional()
  @IsString()
  valor?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(255)
  descripcion?: string | null;
}