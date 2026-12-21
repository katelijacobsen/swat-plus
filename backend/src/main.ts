import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { ValidationPipe} from "@nestjs/common";


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  app.useSecurityHeaders();
  // Produktion: kun adresserne i CORS_ORIGIN (komma-adskilt). Lokalt uden variablen: alle.
  app.enableCors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*' })
  // Der bliver tilføjet ValidationPipe. Den kører før controlleren.
  // Global = vi fortæller den skal benyttes til alle routes

  // whitelist fjerne felter, der ikke har regler i DTO'en. F.eks. hvis jeg skrev emial ville jeg få 400.
  // forbidNonWhitelisted svarer 400 i stedet for at fjerne dem i baggrunden
  // transform hjælper at sende clean value til controlleren
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  // Hooks fra vores service i db'en
  app.enableShutdownHooks()
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
