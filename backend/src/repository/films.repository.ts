import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { FilmDto } from '../films/dto/films.dto';
import { FILM_MODEL, FilmEntity } from './film.schema';

@Injectable()
export class FilmsRepository {
  constructor(
    @Inject(FILM_MODEL) private readonly filmModel: Model<FilmEntity>,
  ) {}

  async findAll(): Promise<FilmDto[]> {
    const docs = await this.filmModel
      .find({}, { _id: 0, schedule: 0 })
      .lean()
      .exec();
    return docs as unknown as FilmDto[];
  }

  async findById(id: string): Promise<FilmEntity | null> {
    return this.filmModel.findOne({ id }, { _id: 0 }).lean<FilmEntity>().exec();
  }
}
