import { Injectable, NotFoundException } from '@nestjs/common';
import { FilmsRepository } from '../repository/films.repository';
import { ScheduleEntity } from '../repository/film.schema';
import {
  FilmsListDto,
  ScheduleItemDto,
  ScheduleListDto,
} from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async getFilms(): Promise<FilmsListDto> {
    const items = await this.filmsRepository.findAll();
    return { total: items.length, items };
  }

  async getSchedule(id: string): Promise<ScheduleListDto> {
    const film = await this.filmsRepository.findById(id);
    if (!film) {
      throw new NotFoundException({ error: 'Film not found' });
    }
    const items = film.schedule.map(toScheduleDto);
    return { total: items.length, items };
  }
}

const toScheduleDto = (schedule: ScheduleEntity): ScheduleItemDto => ({
  id: schedule.id,
  daytime: schedule.daytime,
  hall: String(schedule.hall),
  rows: schedule.rows,
  seats: schedule.seats,
  price: schedule.price,
  taken: schedule.taken,
});
