import { Injectable } from '@nestjs/common';
import { OrderResponseDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  async createOrder(): Promise<OrderResponseDto> {
    return { total: 0, items: [] };
  }
}
