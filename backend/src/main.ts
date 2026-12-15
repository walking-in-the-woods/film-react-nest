import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const messages = errors
          .flatMap((e) => Object.values(e.constraints ?? {}))
          .concat(
            errors.flatMap((e) =>
              Object.values(e.children ?? {}).flatMap((c) =>
                Object.values(c.constraints ?? {}),
              ),
            ),
          )
          .filter(Boolean);
        return new BadRequestException({
          error: messages.join('; ') || 'Validation failed',
        });
      },
    }),
  );
  await app.listen(3000);
}
bootstrap();
