import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes, createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../database/entities/usuario.entity';
import { RecuperacionPassword } from '../database/entities/recuperacion-password.entity';
import { CorreoService } from '../correo/correo.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RecuperacionPasswordService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(RecuperacionPassword)
    private readonly recuperacionRepository: Repository<RecuperacionPassword>,
    private readonly correoService: CorreoService,
    private readonly configService: ConfigService,
  ) {}

  async solicitarRecuperacion(correo: string) {
    const usuario = await this.usuarioRepository.findOne({
      where: { correo },
    });
    if (!usuario) {
      return {
        mensaje:
          'Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.',
      };
    }

    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    await this.recuperacionRepository.update(
      {
        usuarioId: usuario.id,
        utilizado: false,
      },
      {
        utilizado: true,
      },
    );

    const expiracion = new Date(Date.now() + 30 * 60 * 1000);
    const recuperacion = this.recuperacionRepository.create({
      usuarioId: usuario.id,
      tokenHash,
      expiracion,
      utilizado: false,
    });
    await this.recuperacionRepository.save(recuperacion);

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:5173';
    const enlace = `${frontendUrl.replace(/\/$/, '')}/recuperar-password?token=${token}`;
    try {
      await this.correoService.enviarCorreo(
        usuario.correo,
        'Recuperación de contraseña - FisioControl',
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <h2>Recuperación de contraseña</h2>
            <p>Hemos recibido una solicitud para restablecer tu contraseña de FisioControl.</p>
            <p>Haz clic en el siguiente botón para establecer una nueva contraseña:</p>
            <a
              href="${enlace}"
              style="
                display: inline-block;
                padding: 12px 20px;
                background-color: #173957;
                color: white;
                text-decoration: none;
                border-radius: 6px;
              "
            >
              Recuperar contraseña
            </a>
            <p>Este enlace caduca en 30 minutos.</p>
            <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
            <p>Equipo FisioControl</p>
          </div>
        `,
      );
    } catch (error) {

      await this.recuperacionRepository.update(
        { id: recuperacion.id },
        { utilizado: true },
      );
      throw error;
    }
    return {
      mensaje:
        'Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.',
    };
  }

  async restablecerPassword(token: string, nuevaPassword: string) {
  const tokenHash = createHash('sha256')
    .update(token)
    .digest('hex');
  const recuperacion = await this.recuperacionRepository.findOne({
    where: {
      tokenHash,
      utilizado: false,
    },
  });
  if (!recuperacion) {
    throw new BadRequestException(
      'El enlace de recuperación no es válido o ya fue utilizado.',
    );
  }
  if (new Date(recuperacion.expiracion).getTime() <= Date.now()) {
    await this.recuperacionRepository.update(
      { id: recuperacion.id, utilizado: false },
      { utilizado: true },
    );
    throw new BadRequestException(
      'El enlace de recuperación ha expirado. Solicita uno nuevo.',
    );
  }
  const resultado = await this.recuperacionRepository.update(
    {
      id: recuperacion.id,
      utilizado: false,
    },
    {
      utilizado: true,
    },
  );
  if (resultado.affected !== 1) {
    throw new BadRequestException(
      'El enlace de recuperación ya fue utilizado.',
    );
  }
  const usuario = await this.usuarioRepository.findOne({
    where: {
      id: recuperacion.usuarioId,
    },
  });
  if (!usuario) {
    throw new BadRequestException(
      'No se pudo completar la recuperación de contraseña.',
    );
  }
  usuario.passwordHash = await bcrypt.hash(nuevaPassword, 12);
  usuario.intentosFallidos = 0;
  usuario.bloqueadoHasta = null;
  await this.usuarioRepository.save(usuario);
  return {
    mensaje: 'Tu contraseña fue restablecida correctamente.',
  };
}}