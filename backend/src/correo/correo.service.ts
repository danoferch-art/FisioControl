import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
@Injectable()
export class CorreoService {
  private readonly logger = new Logger(CorreoService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly correoEmisor: string;
  constructor(
    private readonly configService: ConfigService,
  ) {
    const host = this.configService.get<string>('MAIL_HOST');
    const port = Number(this.configService.get<string>('MAIL_PORT'));
    const secure =
      this.configService.get<string>('MAIL_SECURE') === 'true';
    const user = this.configService.get<string>('MAIL_USER');
    const pass = this.configService.get<string>('MAIL_PASS');
    this.correoEmisor =
      this.configService.get<string>('MAIL_FROM') || user || '';

    if (!host || !port || !user || !pass) {
      this.logger.error(
        'Faltan variables de configuración SMTP en el archivo .env.',
      );
      throw new Error(
        'Configuración SMTP incompleta. Revisa MAIL_HOST, MAIL_PORT, MAIL_USER y MAIL_PASS.',
      );
    }
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });
    this.logger.log('Servicio de correo inicializado.');
  }

  async verificarConexion(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.log(
        'Conexión SMTP establecida correctamente con Gmail.',
      );
      return true;
    } catch (error: unknown) {
      const detalle =
        error instanceof Error ? error.message : String(error);
      const codigo =
        typeof error === 'object' &&
        error !== null &&
        'code' in error
          ? String(error.code)
          : 'DESCONOCIDO';
      this.logger.error(
        `Error verificando SMTP [${codigo}]: ${detalle}`,
      );
      return false;
    }
  }

  async enviarCorreo(
    destinatario: string,
    asunto: string,
    contenidoHtml: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.correoEmisor,
        to: destinatario,
        subject: asunto,
        html: contenidoHtml,
      });
      this.logger.log(
        `Correo enviado correctamente a ${destinatario}.`,
      );
    } catch (error: unknown) {
      const detalle =
        error instanceof Error ? error.message : String(error);
      const codigo =
        typeof error === 'object' &&
        error !== null &&
        'code' in error
          ? String(error.code)
          : 'DESCONOCIDO';
      this.logger.error(
        `Error enviando correo [${codigo}]: ${detalle}`,
      );
      throw new InternalServerErrorException(
        'No se pudo enviar el correo electrónico. Revisa la configuración del servidor SMTP.',
      );
    }
  }
}
