import { SetMetadata } from '@nestjs/common';
export const PERMISOS_KEY = 'permisos';
export const RequierePermisos = (...permisos: string[]) =>
  SetMetadata(PERMISOS_KEY, permisos);