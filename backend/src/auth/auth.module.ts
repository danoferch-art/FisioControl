import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { Usuario } from '../database/entities/usuario.entity';
import { Rol } from '../database/entities/rol.entity';
import { RolPermiso } from '../database/entities/rol-permiso.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { Consultorio } from '../database/entities/consultorio.entity';
import { RecuperacionPassword } from '../database/entities/recuperacion-password.entity';
import { DatabaseModule } from '../database/database.module';
import { CorreoModule } from '../correo/correo.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RecuperacionPasswordService } from './recuperacion-password.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { TurnstileService } from './turnstile.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermisosGuard } from './guards/permisos.guard';
import { RegistroAcceso } from '../database/entities/registro-acceso.entity';
@Module({
  imports: [
    DatabaseModule,
    HttpModule,
    CorreoModule,
    TypeOrmModule.forFeature([
      Usuario,
      Rol,
      RolPermiso,
      Fisioterapeuta,
      Consultorio,
      RecuperacionPassword,
      RegistroAcceso,
    ]),
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '1d',
        },
      }),
    }),
  ],
  controllers: [
    AuthController,
  ],
  providers: [
    AuthService,
    RecuperacionPasswordService,
    JwtStrategy,
    JwtAuthGuard,
    PermisosGuard,
    TurnstileService,
  ],
  exports: [
    AuthService,
    RecuperacionPasswordService,
    JwtModule,
    PassportModule,
    JwtAuthGuard,
    PermisosGuard,
  ],
})
export class AuthModule {}