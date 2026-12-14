import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true })); // Activa la validación global
  app.enableShutdownHooks(); // Cierra ordenado cuando Render manda SIGTERM al redeployar
  if (process.env.WEB_ORIGIN)
    app.enableCors({ origin: process.env.WEB_ORIGIN });
  await app.listen(process.env.PORT ?? 4000);
}
await bootstrap();
