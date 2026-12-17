import {
    Injectable,
    BadRequestException,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { Usuario } from '../database/entities/usuario.entity';
import { RecuperacionPassword } from '../database/entities/recuperacion-password.entity';
import { CorreoService } from '../correo/correo.service';
@Injectable()
export class RecuperacionPasswordService {
    constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(RecuperacionPassword)
    private readonly recuperacionRepository: Repository<RecuperacionPassword>,
    private readonly dataSource: DataSource,
    private readonly correoService: CorreoService,
    ) {}
    async solicitarRecuperacion(correo: string) {
    if (typeof correo !== 'string' || !correo.trim()) {
        throw new BadRequestException(
        'Debes proporcionar un correo electrónico válido',
        );
    }
    const correoNormalizado = correo.trim().toLowerCase();
    const usuario = await this.usuarioRepository.findOne({
        where: {
        correo: correoNormalizado,
        activo: true,
        },
    });
    if (!usuario) {
        return {
        mensaje:
            'Si el correo está registrado, recibirás un código de recuperación.',
        };
    }
    const codigo = randomInt(100000, 1000000).toString();
    const tokenHash = await bcrypt.hash(codigo, 10);
    const expiracion = new Date(
        Date.now() + 10 * 60 * 1000,
    );
    const recuperacion = this.recuperacionRepository.create({
        usuarioId: usuario.id,
        tokenHash,
        expiracion,
        utilizado: false,
    });
    await this.dataSource.transaction(async (manager) => {
        await manager.update(
        RecuperacionPassword,
        {
            usuarioId: usuario.id,
            utilizado: false,
        },
        {
            utilizado: true,
        },
        );
        await manager.save(RecuperacionPassword, recuperacion);
    });
    try {
        await this.correoService.enviarCorreo(
        usuario.correo,
        'Recuperación de contraseña - FisioControl',
        `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>Recuperación de contraseña</h2>
            <p>Hola ${usuario.nombre},</p>
            <p>Recibimos una solicitud para restablecer tu contraseña.</p>
            <p>Tu código de recuperación es:</p>
            <h1 style="letter-spacing: 8px; color: #173957;">
                ${codigo}
            </h1>
            <p>Este código vence en 10 minutos.</p>
            <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
            <hr />
            <p>FisioControl</p>
            </div>
        `,
        );
    } catch {
        throw new InternalServerErrorException(
        'No se pudo enviar el correo de recuperación. Inténtalo nuevamente.',
        );
    }
    return {
        mensaje:
        'Si el correo está registrado, recibirás un código de recuperación.',
    };
    }
    async restablecerPassword(
    correo: string,
    codigo: string,
    nuevaPassword: string,
    ) {
    if (
        typeof correo !== 'string' ||
        !correo.trim() ||
        typeof codigo !== 'string' ||
        typeof nuevaPassword !== 'string'
    ) {
        throw new BadRequestException(
        'Debes proporcionar el correo, código y nueva contraseña',
        );
    }
    const correoNormalizado = correo.trim().toLowerCase();
    if (!/^\d{6}$/.test(codigo)) {
        throw new BadRequestException(
        'El código debe tener exactamente 6 dígitos',
        );
    }
    // Validar contraseña.
    const passwordValida =
        nuevaPassword.length >= 8 &&
        /[a-z]/.test(nuevaPassword) &&
        /[A-Z]/.test(nuevaPassword) &&
        /[0-9]/.test(nuevaPassword) &&
        /[^A-Za-z0-9]/.test(nuevaPassword);
    if (!passwordValida) {
        throw new BadRequestException(
        'La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula, número y símbolo',
        );
    }
    const usuario = await this.usuarioRepository.findOne({
        where: {
        correo: correoNormalizado,
        activo: true,
        },
    });
    if (!usuario) {
        throw new BadRequestException(
        'El código o el correo no son válidos',
        );
    }
    const recuperaciones = await this.recuperacionRepository.find({
        where: {
        usuarioId: usuario.id,
        utilizado: false,
        },
        order: {
        creadoEn: 'DESC',
        },
    });
    const recuperacion = recuperaciones[0];
    if (!recuperacion) {
        throw new BadRequestException(
        'No existe una solicitud de recuperación válida',
        );
    }
    if (
        new Date(recuperacion.expiracion).getTime() <= Date.now()
    ) {
        recuperacion.utilizado = true;
        await this.recuperacionRepository.save(recuperacion);
        throw new BadRequestException(
        'El código ha expirado. Solicita uno nuevo',
        );
    }

    const codigoValido = await bcrypt.compare(
        codigo,
        recuperacion.tokenHash,
    );
    if (!codigoValido) {
        throw new BadRequestException(
        'El código de recuperación es incorrecto',
    );
}
    const passwordHash = await bcrypt.hash(
        nuevaPassword,
        12,
    );
    await this.dataSource.transaction(async (manager) => {
        const recuperacionRepository =
        manager.getRepository(RecuperacionPassword);
        const usuarioRepository =
        manager.getRepository(Usuario);
    const codigoActual = await recuperacionRepository.findOne({
        where: {
        id: recuperacion.id,
        usuarioId: usuario.id,
        utilizado: false,
        },
        lock: {
        mode: 'pessimistic_write',
        },
    });
    if (
        !codigoActual ||
        new Date(codigoActual.expiracion).getTime() <= Date.now()
    ) {
        throw new BadRequestException(
        'El código ya fue utilizado o ha expirado',
        );
    }
    const sigueSiendoValido = await bcrypt.compare(
        codigo,
        codigoActual.tokenHash,
    );
    if (!sigueSiendoValido) {
        throw new BadRequestException(
        'El código de recuperación no es válido',
    );
}
    usuario.passwordHash = passwordHash;
    codigoActual.utilizado = true;
    await usuarioRepository.save(usuario);
    await recuperacionRepository.save(codigoActual);
    });
    return {
    mensaje: 'Tu contraseña se restableció correctamente',
    };
}
}