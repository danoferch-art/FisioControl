import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegistroDto } from './dto/registro.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
interface RequestConUsuario extends Request {
  user: {
    id: number;
    correo: string;
    rolId: number;
    rol: string;
  };
}
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Req() request: Request,
  ) {
    return this.authService.login(
      loginDto,
      request.ip,
      request.headers['user-agent'],
    );
  }
  @Post('registro')
  async registro(
    @Body() registroDto: RegistroDto,
  ) {
    return this.authService.registro(registroDto);
  }
  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  perfil(
    @Req() request: RequestConUsuario,
  ) {
    return {
      mensaje: 'Token válido. Acceso autorizado.',
      usuario: request.user,
    };
  }
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() request: RequestConUsuario,
  ) {
    return this.authService.cerrarSesion(
      request.user.id,
      request.user.correo,
      request.ip,
      request.headers['user-agent'],
    );
  }
}