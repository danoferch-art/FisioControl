import {
  IsEmail,
  IsNotEmpty,
} from 'class-validator';
export class SolicitarRecuperacionDto {
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  correo!: string;
}