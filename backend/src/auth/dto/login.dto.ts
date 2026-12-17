import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  @MaxLength(150, { message: 'El correo electrónico es demasiado largo' })
  correo!: string;

  @IsString({ message: 'La contraseña debe ser un texto válido' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga' })
  password!: string;

  @IsOptional()
  @IsString({ message: 'El token CAPTCHA no es válido' })
  @IsNotEmpty({ message: 'Completa la verificación CAPTCHA' })
  @MaxLength(2048, { message: 'El token CAPTCHA no es válido' })
  captchaToken?: string;
}
