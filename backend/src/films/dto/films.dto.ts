import { Expose, Transform } from 'class-transformer';

export class FilmDto {
  @Expose()
  id: string;

  @Expose()
  rating: number;

  @Expose()
  director: string;

  @Expose()
  tags: string[];

  @Expose()
  title: string;

  @Expose()
  about: string;

  @Expose()
  description: string;

  @Expose()
  image: string;

  @Expose()
  cover: string;
}

export class FilmsListDto {
  total: number;
  items: FilmDto[];
}

export class ScheduleItemDto {
  @Expose()
  id: string;

  @Expose()
  daytime: string;

  @Expose()
  @Transform(({ value }) => String(value))
  hall: string;

  @Expose()
  rows: number;

  @Expose()
  seats: number;

  @Expose()
  price: number;

  @Expose()
  taken: string[];
}

export class ScheduleListDto {
  total: number;
  items: ScheduleItemDto[];
}
