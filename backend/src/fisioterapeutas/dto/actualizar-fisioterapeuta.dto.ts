import {
  IsString,
  IsOptional,
  IsInt,
  MaxLength,
  Min,
  IsEmail,
  IsDateString,
} from 'class-validator';
export class ActualizarFisioterapeutaDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido?: string | null;
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  correo?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string | null;
  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  especialidad?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  matricula?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefonoProfesional?: string | null;

  @IsOptional()
  @IsString()
  biografia?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  experiencia?: string | null;

  @IsOptional()
  @IsString()
  formacion?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  consultorioId?: number | null;
}