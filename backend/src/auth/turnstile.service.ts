import {
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

interface RespuestaTurnstile {
  success: boolean;
  'error-codes'?: string[];
}
const URL_VERIFICACION =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const ERRORES_DE_CONFIGURACION = [
  'missing-input-secret',
  'invalid-input-secret',
];
const IPS_LOCALES = ['::1', '127.0.0.1', '::ffff:127.0.0.1'];
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}
  async verificarToken(
    token: string,
    ip?: string,
  ): Promise<boolean> {
    const secretKey = this.configService.get<string>(
      'TURNSTILE_SECRET_KEY',
    );
    if (!secretKey) {
      throw new InternalServerErrorException(
        'No está configurada la clave secreta de CAPTCHA',
      );
    }
    if (!token) {
      return false;
    }
    let datos: RespuestaTurnstile;
    try {
      const respuesta = await firstValueFrom(
        this.httpService.post<RespuestaTurnstile>(
          URL_VERIFICACION,
          {
            secret: secretKey,
            response: token,
            ...(ip && !IPS_LOCALES.includes(ip)
              ? { remoteip: ip }
              : {}),
          },
          { timeout: 5000 },
        ),
      );
      datos = respuesta.data;
    } catch (error: unknown) {
      this.logger.error(
        'No se pudo contactar con Cloudflare Turnstile',
        error instanceof Error ? error.stack : undefined,
      );
      throw new ServiceUnavailableException(
        'No fue posible verificar el CAPTCHA. Intenta nuevamente en unos minutos',
      );
    }
    if (datos?.success === true) {
      return true;
    }
    const codigos = datos?.['error-codes'] ?? [];
    this.logger.warn(
      `Verificación CAPTCHA rechazada: ${codigos.join(', ') || 'sin código'}`,
    );
    if (
      codigos.some((codigo) =>
        ERRORES_DE_CONFIGURACION.includes(codigo),
      )
    ) {
      throw new InternalServerErrorException(
        'La clave secreta de CAPTCHA no es válida',
      );
    }
    return false;
  }
}