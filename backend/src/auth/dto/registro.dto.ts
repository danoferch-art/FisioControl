import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
  IsInt,
  IsPositive,
} from 'class-validator';
export class RegistroDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100)
  nombre!: string;
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @MaxLength(100)
  apellido!: string;
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  @MaxLength(150)
  correo!: string;
  @IsString()
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres',
  })
  @MaxLength(72, {
    message: 'La contraseña es demasiado larga',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
    message:
      'La contraseña debe incluir mayúsculas, minúsculas, números y caracteres especiales',
  })
  password!: string;
  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string;
  @IsOptional()
  @IsString()
  @MaxLength(120)
  especialidad?: string;
  @IsOptional()
  @IsString()
  @MaxLength(80)
  matricula?: string;
  @IsOptional()
  @IsString()
  @MaxLength(255)
  biografia?: string;
  @IsOptional()
  @IsInt({ message: 'El consultorio seleccionado no es válido' })
  @IsPositive({ message: 'El consultorio seleccionado no es válido' })
  consultorioId?: number;
}