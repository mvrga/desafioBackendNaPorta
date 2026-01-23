import { Injectable } from '@nestjs/common';
import { Prisma, OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto) {
    return this.prisma.order.create({
      data: {
        number: dto.number,
        estimatedDeliveryDate: new Date(dto.estimatedDeliveryDate),
        status: dto.status ?? OrderStatus.PENDING,
        customerName: dto.customerName,
        customerDocument: dto.customerDocument,
        deliveryAddress: {
          create: {
            street: dto.deliveryAddress.street,
            number: dto.deliveryAddress.number,
            complement: dto.deliveryAddress.complement,
            district: dto.deliveryAddress.district,
            city: dto.deliveryAddress.city,
            state: dto.deliveryAddress.state,
            zipCode: dto.deliveryAddress.zipCode,
          },
        },
        orderItems: {
          create: dto.items.map((item) => ({
            description: item.description,
            priceCents: item.priceCents,
            quantity: item.quantity,
          })),
        },
      },
      include: { deliveryAddress: true, orderItems: true },
    });
  }

  async findById(id: string) {
    return this.prisma.order.findFirst({
      where: { id, deletedAt: null },
      include: { deliveryAddress: true, orderItems: true },
    });
  }

  async findMany(filters: {
    number?: string;
    status?: OrderStatus;
    startDate?: string;
    endDate?: string;
  }) {
    const where: Prisma.OrderWhereInput = {
      deletedAt: null,
    };

    if (filters.number) {
      where.number = filters.number;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {
        ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
        ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}),
      };
    }

    return this.prisma.order.findMany({
      where,
      include: { deliveryAddress: true, orderItems: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateOrderDto) {
    const data: Prisma.OrderUpdateInput = {};

    if (dto.number) data.number = dto.number;
    if (dto.estimatedDeliveryDate) {
      data.estimatedDeliveryDate = new Date(dto.estimatedDeliveryDate);
    }
    if (dto.status) data.status = dto.status;
    if (dto.customerName) data.customerName = dto.customerName;
    if (dto.customerDocument) data.customerDocument = dto.customerDocument;

    if (dto.deliveryAddress) {
      data.deliveryAddress = {
        upsert: {
          create: {
            street: dto.deliveryAddress.street,
            number: dto.deliveryAddress.number,
            complement: dto.deliveryAddress.complement,
            district: dto.deliveryAddress.district,
            city: dto.deliveryAddress.city,
            state: dto.deliveryAddress.state,
            zipCode: dto.deliveryAddress.zipCode,
          },
          update: {
            street: dto.deliveryAddress.street,
            number: dto.deliveryAddress.number,
            complement: dto.deliveryAddress.complement,
            district: dto.deliveryAddress.district,
            city: dto.deliveryAddress.city,
            state: dto.deliveryAddress.state,
            zipCode: dto.deliveryAddress.zipCode,
          },
        },
      };
    }

    if (dto.items) {
      data.orderItems = {
        deleteMany: {},
        create: dto.items.map((item) => ({
          description: item.description,
          priceCents: item.priceCents,
          quantity: item.quantity,
        })),
      };
    }

    return this.prisma.order.update({
      where: { id },
      data,
      include: { deliveryAddress: true, orderItems: true },
    });
  }

  async softDelete(id: string) {
    return this.prisma.order.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
