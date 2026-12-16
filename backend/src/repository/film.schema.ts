import { Connection, Model, Schema } from 'mongoose';

export const FILM_MODEL = 'FILM_MODEL';

export interface ScheduleEntity {
  id: string;
  daytime: string;
  hall: number;
  rows: number;
  seats: number;
  price: number;
  taken: string[];
}

export interface FilmEntity {
  id: string;
  rating: number;
  director: string;
  tags: string[];
  image: string;
  cover: string;
  title: string;
  about: string;
  description: string;
  schedule: ScheduleEntity[];
}

const scheduleSchema = new Schema<ScheduleEntity>(
  {
    id: { type: String, required: true },
    daytime: { type: String, required: true },
    hall: { type: Number, required: true },
    rows: { type: Number, required: true },
    seats: { type: Number, required: true },
    price: { type: Number, required: true },
    taken: { type: [String], default: [] },
  },
  { _id: false },
);

export const filmSchema = new Schema<FilmEntity>(
  {
    id: { type: String, required: true, unique: true },
    rating: { type: Number, required: true },
    director: { type: String, required: true },
    tags: { type: [String], default: [] },
    image: { type: String, required: true },
    cover: { type: String, required: true },
    title: { type: String, required: true },
    about: { type: String, required: true },
    description: { type: String, required: true },
    schedule: { type: [scheduleSchema], default: [] },
  },
  {
    collection: 'films',
    versionKey: false,
    // отключаем виртуальное поле id (по умолчанию возвращает _id.toString())
    // — у нас свой реальный строковый id из стаба
    id: false,
  },
);

export const createFilmModel = (connection: Connection): Model<FilmEntity> =>
  connection.models['Film'] ?? connection.model<FilmEntity>('Film', filmSchema);
