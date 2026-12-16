import { NestFactory } from '@nestjs/core';
import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { AppModule } from './app.module';
import 'dotenv/config';

/**
 * Рекурсивно собирает сообщения валидации из дерева ValidationError,
 * включая вложенные элементы массивов (tickets[i].row и т.п.).
 */
const collectValidationMessages = (errors: ValidationError[]): string[] => {
  const messages: string[] = [];
  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      messages.push(...collectValidationMessages(error.children));
    }
  }
  return messages;
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const messages = collectValidationMessages(errors).filter(Boolean);
        return new BadRequestException({
          error: messages.join('; ') || 'Validation failed',
        });
      },
    }),
  );
  await app.listen(3000);
}
bootstrap();
