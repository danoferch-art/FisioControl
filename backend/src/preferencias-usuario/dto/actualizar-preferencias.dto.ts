import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
export class ActualizarPreferenciasDto {
  @IsOptional()
  @IsString()
  @IsIn(['es', 'en'])
  idioma?: string;

  @IsOptional()
  @IsString()
  @IsIn(['DD/MM/AAAA', 'MM/DD/AAAA', 'AAAA-MM-DD'])
  formatoFecha?: string;

  @IsOptional()
  @IsString()
  @IsIn(['12 horas', '24 horas'])
  formatoHora?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zonaHoraria?: string;

  @IsOptional()
  @IsString()
  @IsIn(['claro', 'oscuro', 'sistema'])
  tema?: string;

  @IsOptional()
  @IsBoolean()
  notificacionesCitas?: boolean;

  @IsOptional()
  @IsBoolean()
  notificacionesRecordatorios?: boolean;

  @IsOptional()
  @IsBoolean()
  notificacionesTratamientos?: boolean;
}