import { Injectable } from '@nestjs/common';
import { FilmsListDto, ScheduleListDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  async getFilms(): Promise<FilmsListDto> {
    return { total: 0, items: [] };
  }

  async getSchedule(): Promise<ScheduleListDto> {
    return { total: 0, items: [] };
  }
}
