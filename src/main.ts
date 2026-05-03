import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🔥 VALIDACIÓN GLOBAL (MUY IMPORTANTE)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // elimina campos no definidos en DTO
      forbidNonWhitelisted: true, // lanza error si envían campos extra
      transform: true, // convierte tipos automáticamente
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // 🔥 ESTO ES CLAVE
    }),
  );

  // (opcional pero recomendado)
  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();