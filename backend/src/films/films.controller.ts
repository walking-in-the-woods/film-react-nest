import { Controller, Get } from '@nestjs/common';
import { FilmsService } from './films.service';
import { FilmsListDto, ScheduleListDto } from './dto/films.dto';

@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  getFilms(): Promise<FilmsListDto> {
    return this.filmsService.getFilms();
  }

  @Get(':id/schedule')
  getSchedule(): Promise<ScheduleListDto> {
    return this.filmsService.getSchedule();
  }
}
