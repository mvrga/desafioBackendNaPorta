import { PrismaClient, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

const randomFrom = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.deliveryAddress.deleteMany();
  await prisma.order.deleteMany();

  const statuses = [
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELED,
  ];

  for (let i = 1; i <= 15; i += 1) {
    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3 + i);

    await prisma.order.create({
      data: {
        number: `ORD-${1000 + i}`,
        estimatedDeliveryDate,
        status: randomFrom(statuses),
        customerName: `Cliente ${i}`,
        customerDocument: `000.000.000-0${i}`,
        deliveryAddress: {
          create: {
            street: `Rua ${i}`,
            number: `${100 + i}`,
            complement: i % 2 === 0 ? `Apto ${i}` : null,
            district: 'Centro',
            city: 'Sao Paulo',
            state: 'SP',
            zipCode: `01000-0${i}`,
          },
        },
        orderItems: {
          create: [
            {
              description: `Item A ${i}`,
              priceCents: 1990 + i * 10,
              quantity: 1,
            },
            {
              description: `Item B ${i}`,
              priceCents: 990 + i * 5,
              quantity: 2,
            },
          ],
        },
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
