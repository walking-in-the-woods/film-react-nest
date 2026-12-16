import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { FILM_MODEL, FilmEntity } from './film.schema';

/**
 * Доменная сущность фильма без расписания — то, что отдаём в списке фильмов.
 */
export type FilmWithoutSchedule = Omit<FilmEntity, 'schedule'>;

@Injectable()
export class FilmsRepository {
  constructor(
    @Inject(FILM_MODEL) private readonly filmModel: Model<FilmEntity>,
  ) {}

  async findAll(): Promise<FilmWithoutSchedule[]> {
    const docs = await this.filmModel
      .find({}, { _id: 0, schedule: 0 })
      .lean<FilmWithoutSchedule[]>()
      .exec();
    return docs;
  }

  async findById(id: string): Promise<FilmEntity | null> {
    return this.filmModel.findOne({ id }, { _id: 0 }).lean<FilmEntity>().exec();
  }

  /**
   * Атомарно добавляет места в taken указанного сеанса.
   * Возвращает true, если бронирование успешно; false — если
   * хотя бы одно место уже занято (или сеанс не найден).
   */
  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    if (seats.length === 0) {
      return true;
    }
    const result = await this.filmModel
      .updateOne(
        {
          id: filmId,
          schedule: {
            $elemMatch: {
              id: sessionId,
              taken: { $nin: seats },
            },
          },
        },
        {
          $addToSet: { 'schedule.$.taken': { $each: seats } },
        },
      )
      .exec();
    return result.modifiedCount === 1;
  }

  /**
   * Освобождает места (используется для отката при ошибке в середине заказа).
   */
  async releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    if (seats.length === 0) {
      return;
    }
    await this.filmModel
      .updateOne(
        { id: filmId, 'schedule.id': sessionId },
        { $pull: { 'schedule.$.taken': { $in: seats } } },
      )
      .exec();
  }
}
