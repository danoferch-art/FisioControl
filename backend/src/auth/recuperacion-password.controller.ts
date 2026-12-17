import {
    Body,
    Controller,
    Post,
    BadRequestException,
    } from '@nestjs/common';
    import { RecuperacionPasswordService } from './recuperacion-password.service';
    @Controller('recuperacion-password')
    export class RecuperacionPasswordController {
    constructor(
        private readonly recuperacionPasswordService: RecuperacionPasswordService,
    ) {}
    @Post('solicitar')
    async solicitar(
        @Body() body: { correo: string },
    ) {
        if (
        !body ||
        typeof body.correo !== 'string' ||
        !body.correo.trim()
        ) {
        throw new BadRequestException(
            'Debes proporcionar un correo electrónico válido',
        );
        }
        return this.recuperacionPasswordService.solicitarRecuperacion(
        body.correo,
        );
    }
    @Post('restablecer')
    async restablecer(
        @Body()
        body: {
        correo: string;
        codigo: string;
        nuevaPassword: string;
        },
    ) {
        if (
        !body ||
        typeof body.correo !== 'string' ||
        !body.correo.trim() ||
        typeof body.codigo !== 'string' ||
        typeof body.nuevaPassword !== 'string'
        ) {
        throw new BadRequestException(
            'Debes proporcionar el correo, código y nueva contraseña',
        );
        }
        return this.recuperacionPasswordService.restablecerPassword(
        body.correo,
        body.codigo,
        body.nuevaPassword,
    );
    }
}