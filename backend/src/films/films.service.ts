import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { FilmsRepository } from '../repository/films.repository';
import {
  FilmDto,
  FilmsListDto,
  ScheduleItemDto,
  ScheduleListDto,
} from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async getFilms(): Promise<FilmsListDto> {
    const entities = await this.filmsRepository.findAll();
    const items = entities.map((entity) =>
      plainToInstance(FilmDto, entity, { excludeExtraneousValues: true }),
    );
    return { total: items.length, items };
  }

  async getSchedule(id: string): Promise<ScheduleListDto> {
    const film = await this.filmsRepository.findById(id);
    if (!film) {
      throw new NotFoundException({ error: 'Film not found' });
    }
    const items = film.schedule.map((schedule) =>
      plainToInstance(ScheduleItemDto, schedule, {
        excludeExtraneousValues: true,
      }),
    );
    return { total: items.length, items };
  }
}
