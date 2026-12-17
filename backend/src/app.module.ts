import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PacientesModule } from './pacientes/pacientes.module';
import { AntecedentesMedicosModule } from './antecedentes-medicos/antecedentes-medicos.module';
import { EvaluacionesModule } from './evaluaciones/evaluaciones.module';
import { CitasModule } from './citas/citas.module';
import { TratamientosModule } from './tratamientos/tratamientos.module';
import { PacienteTratamientosModule } from './paciente-tratamiento/paciente-tratamientos.module';
import { SesionesModule } from './sesiones/sesiones.module';
import { NotificacionesModule } from './notificaciones/notificaciones.module';
import { RecuperacionPasswordModule } from './recuperacion-password/recuperacion-password.module';
import { ConfiguracionesModule } from './configraciones/configuraciones.module';
import { EstadisticasModule } from './estadisticas/estadisticas.module';
import { ReportesModule } from './reportes/reportes.module';
import { FisioterapeutasModule } from './fisioterapeutas/fisioterapeutas.module';
import { ConsultoriosModule } from './consultorios/consultorios.module';
import { RegistrosAccesoModule } from './registros-acceso/registros-acceso.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PreferenciasUsuarioModule } from './preferencias-usuario/preferencias-usuario.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql' as const,
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: Number(configService.get<string>('DB_PORT', '3306')),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_DATABASE', 'fisiocontrol'),
        // TiDB Cloud exige conexión cifrada
        ssl:
          configService.get<string>('DB_SSL') === 'true'
            ? { minVersion: 'TLSv1.2' }
            : undefined,
        autoLoadEntities: true,
        synchronize: false,
        logging: false,
      }),
    }),

    DatabaseModule,
    AuthModule,
    PacientesModule,
    AntecedentesMedicosModule,
    EvaluacionesModule,
    CitasModule,
    TratamientosModule,
    PacienteTratamientosModule,
    SesionesModule,
    NotificacionesModule,
    RecuperacionPasswordModule,
    ConfiguracionesModule,
    EstadisticasModule,
    ReportesModule,
    FisioterapeutasModule,
    ConsultoriosModule,
    RegistrosAccesoModule,
    DashboardModule,
    PreferenciasUsuarioModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}