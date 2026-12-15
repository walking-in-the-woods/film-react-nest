import { Controller, Post } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderResponseDto } from './dto/order.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  createOrder(): Promise<OrderResponseDto> {
    return this.orderService.createOrder();
  }
}
