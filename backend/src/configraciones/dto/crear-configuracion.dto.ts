import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
export class CrearConfiguracionDto {
  @IsString()
  @IsNotEmpty({ message: 'La clave es obligatoria.' })
  @MaxLength(100)
  clave!: string;
  @IsOptional()
  @IsString()
  valor?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(255)
  descripcion?: string | null;
}