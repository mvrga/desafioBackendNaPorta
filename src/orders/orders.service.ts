import { Injectable, NotFoundException } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ListOrdersDto } from './dto/list-orders.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  create(dto: CreateOrderDto) {
    return this.ordersRepository.create(dto);
  }

  list(filters: ListOrdersDto) {
    return this.ordersRepository.findMany(filters);
  }

  async update(id: string, dto: UpdateOrderDto) {
    const existing = await this.ordersRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Order not found');
    }

    return this.ordersRepository.update(id, dto);
  }

  async remove(id: string) {
    const existing = await this.ordersRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Order not found');
    }

    await this.ordersRepository.softDelete(id);
  }
}
