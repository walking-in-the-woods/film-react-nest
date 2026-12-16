import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import mongoose, { Connection } from 'mongoose';

import { FilmsRepository } from './films.repository';
import { createFilmModel, FILM_MODEL } from './film.schema';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';

@Module({
  providers: [
    {
      provide: DATABASE_CONNECTION,
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<Connection> => {
        const url = config.get<string>('DATABASE_URL');
        return mongoose.createConnection(url).asPromise();
      },
    },
    {
      provide: FILM_MODEL,
      inject: [DATABASE_CONNECTION],
      useFactory: createFilmModel,
    },
    FilmsRepository,
  ],
  exports: [FilmsRepository],
})
export class RepositoryModule {}
