import { randomUUID } from 'crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FilmsRepository } from '../repository/films.repository';
import { ScheduleEntity } from '../repository/film.schema';
import {
  CreateOrderDto,
  OrderResponseDto,
  OrderResultDto,
  TicketDto,
} from './dto/order.dto';

interface Group {
  filmId: string;
  sessionId: string;
  session: ScheduleEntity;
  seats: string[];
  tickets: TicketDto[];
}

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async createOrder(dto: CreateOrderDto): Promise<OrderResponseDto> {
    if (!dto.tickets || dto.tickets.length === 0) {
      throw new BadRequestException({ error: 'Tickets list is empty' });
    }

    this.assertNoDuplicates(dto.tickets);

    const groups = this.groupTickets(dto.tickets);

    // Фаза 1: валидация всех групп до любой мутации
    for (const group of groups.values()) {
      const film = await this.filmsRepository.findById(group.filmId);
      if (!film) {
        throw new BadRequestException({
          error: `Film not found: ${group.filmId}`,
        });
      }
      const session = film.schedule.find((s) => s.id === group.sessionId);
      if (!session) {
        throw new BadRequestException({
          error: `Session not found: ${group.sessionId}`,
        });
      }
      for (const t of group.tickets) {
        if (
          t.row < 1 ||
          t.row > session.rows ||
          t.seat < 1 ||
          t.seat > session.seats
        ) {
          throw new BadRequestException({
            error: `Seat out of range: ${t.row}:${t.seat}`,
          });
        }
      }
      group.session = session;
    }

    // Фаза 2: атомарное бронирование по группам с откатом при ошибке
    const booked: Group[] = [];
    try {
      for (const group of groups.values()) {
        const ok = await this.filmsRepository.takeSeats(
          group.filmId,
          group.sessionId,
          group.seats,
        );
        if (!ok) {
          throw new BadRequestException({ error: 'Seat is already taken' });
        }
        booked.push(group);
      }
    } catch (err) {
      for (const g of booked) {
        await this.filmsRepository.releaseSeats(g.filmId, g.sessionId, g.seats);
      }
      throw err;
    }

    // Фаза 3: формирование ответа — эхо исходных тикетов + id
    const items: OrderResultDto[] = dto.tickets.map((t) => ({
      id: randomUUID(),
      film: t.film,
      session: t.session,
      daytime: t.daytime,
      row: t.row,
      seat: t.seat,
      price: t.price,
    }));
    return { total: items.length, items };
  }

  private assertNoDuplicates(tickets: TicketDto[]): void {
    const seen = new Set<string>();
    for (const t of tickets) {
      const key = `${t.film}:${t.session}:${t.row}:${t.seat}`;
      if (seen.has(key)) {
        throw new BadRequestException({ error: 'Duplicate seats in order' });
      }
      seen.add(key);
    }
  }

  private groupTickets(tickets: TicketDto[]): Map<string, Group> {
    const groups = new Map<string, Group>();
    for (const t of tickets) {
      const key = `${t.film}:${t.session}`;
      let group = groups.get(key);
      if (!group) {
        group = {
          filmId: t.film,
          sessionId: t.session,
          session: null as unknown as ScheduleEntity,
          seats: [],
          tickets: [],
        };
        groups.set(key, group);
      }
      group.seats.push(`${t.row}:${t.seat}`);
      group.tickets.push(t);
    }
    return groups;
  }
}
