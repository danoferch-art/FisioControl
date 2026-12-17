import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
export class CrearPacienteDto {
  @ApiProperty({
    description: 'Nombres del paciente.',
    example: 'Juan Carlos',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Los nombres son obligatorios' })
  @MinLength(2, { message: 'Los nombres deben tener al menos 2 caracteres' })
  @MaxLength(100)
  @Matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, {
    message: 'Los nombres solo pueden contener letras',
  })
  nombres!: string;

  @ApiProperty({
    description: 'Apellidos del paciente.',
    example: 'Pérez García',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Los apellidos son obligatorios' })
  @MinLength(2, { message: 'Los apellidos deben tener al menos 2 caracteres' })
  @MaxLength(100)
  @Matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/, {
    message: 'Los apellidos solo pueden contener letras',
  })
  apellidos!: string;

  @ApiProperty({
    description: 'Número de documento de identidad del paciente.',
    example: '12345678',
    minLength: 5,
    maxLength: 15,
    pattern: '^[0-9]{5,15}$',
  })
  @IsString()
  @IsNotEmpty({ message: 'El CI es obligatorio' })
  @MinLength(5, { message: 'El CI debe tener al menos 5 dígitos' })
  @MaxLength(15)
  @Matches(/^[0-9]{5,15}$/, {
    message: 'El CI solo debe contener números (entre 5 y 15 dígitos)',
  })
  ci!: string;
  @ApiPropertyOptional({
    description: 'Fecha de nacimiento del paciente.',
    example: '1995-08-15',
    format: 'date',
  })
  @IsOptional()
  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' })
  fechaNacimiento?: string;
  @ApiPropertyOptional({
    description: 'Sexo del paciente.',
    example: 'masculino',
    enum: ['masculino', 'femenino', 'otro', 'no_especificado'],
  })
  @IsOptional()
  @IsIn(
    ['masculino', 'femenino', 'otro', 'no_especificado'],
    { message: 'El sexo seleccionado no es válido' },
  )
  sexo?: 'masculino' | 'femenino' | 'otro' | 'no_especificado';
  @ApiPropertyOptional({
    description: 'Número de teléfono del paciente.',
    example: '71234567',
    maxLength: 15,
    pattern: '^[0-9]{7,15}$',
  })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  @Matches(/^[0-9]{7,15}$/, {
    message: 'El teléfono debe contener entre 7 y 15 dígitos',
  })
  telefono?: string;
  @ApiPropertyOptional({
    description: 'Correo electrónico del paciente.',
    example: 'paciente@gmail.com',
    maxLength: 150,
  })
  @IsOptional()
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(150)
  correo?: string;
  @ApiPropertyOptional({
    description: 'Dirección de domicilio del paciente.',
    example: 'Zona Central, La Paz',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string;
  @ApiPropertyOptional({
    description: 'Nombre del contacto de emergencia.',
    example: 'María García',
    maxLength: 150,
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  contactoEmergencia?: string;
  @ApiPropertyOptional({
    description: 'Teléfono del contacto de emergencia.',
    example: '76543210',
    maxLength: 15,
    pattern: '^[0-9]{7,15}$',
  })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  @Matches(/^[0-9]{7,15}$/, {
    message: 'El teléfono de emergencia debe contener entre 7 y 15 dígitos',
  })
  telefonoEmergencia?: string;
  @ApiPropertyOptional({
    description: 'Observaciones adicionales sobre el paciente.',
    example: 'Presenta molestias musculares recurrentes.',
  })
  @IsOptional()
  @IsString()
  observaciones?: string;
}