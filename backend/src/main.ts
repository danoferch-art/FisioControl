import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.enableCors({
    origin: true,
    credentials: true,
  });
  const configuracionSwagger = new DocumentBuilder()
    .setTitle('FisioControl API')
    .setDescription('API para la gestión de pacientes, citas, tratamientos, reportes y estadisticas de fisioterapia.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const documento = SwaggerModule.createDocument(app, configuracionSwagger);
  SwaggerModule.setup('docs', app, documento);
  // En producción, NestJS también sirve el build de React
  const carpetaPublica = join(process.cwd(), 'public');
  if (existsSync(carpetaPublica)) {
    app.useStaticAssets(carpetaPublica);
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || /^\/(api|docs)/.test(req.path)) return next();
      res.sendFile(join(carpetaPublica, 'index.html'));
    });
  }

  const puerto = process.env.PORT ?? 3001;
  await app.listen(puerto);
  console.log(`FisioControl API ejecutándose en el puerto ${puerto}`);
  console.log(`Documentación Swagger disponible en http://localhost:${puerto}/docs`);
}
void bootstrap();