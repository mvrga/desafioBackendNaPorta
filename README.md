# naPorta Backend Challenge

API REST em NestJS + PostgreSQL + Prisma com autenticacao JWT (Bearer).

## Requisitos
- Node.js 18+
- pnpm
- Docker

## Setup

1) Subir o banco (Docker Compose V1):

```bash
docker-compose up -d
```

2) Instalar dependencias:

```bash
pnpm i
```

3) Migrations (Prisma):

```bash
pnpm dlx prisma migrate dev --name init
```

4) Seed (dados ficticios):

```bash
pnpm dlx prisma db seed
```

5) Rodar a API:

```bash
pnpm run start:dev
```

## Variaveis de ambiente

Arquivo `.env` (ja incluido no projeto):

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/naporta?schema=public"
JWT_SECRET="change-me"
ADMIN_USER="admin"
ADMIN_PASS="admin123"
```

## Auth

- **POST** `/auth/login`
- Body:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

- Response:

```json
{
  "accessToken": "<jwt>"
}
```

## Pedidos

Todas as rotas de `/orders` requerem `Authorization: Bearer <token>`.

### Criar pedido
**POST** `/orders`

```json
{
  "number": "ORD-2001",
  "estimatedDeliveryDate": "2026-02-10T12:00:00.000Z",
  "status": "CONFIRMED",
  "customerName": "Cliente X",
  "customerDocument": "123.456.789-00",
  "deliveryAddress": {
    "street": "Rua A",
    "number": "100",
    "complement": "Apto 10",
    "district": "Centro",
    "city": "Sao Paulo",
    "state": "SP",
    "zipCode": "01000-000"
  },
  "items": [
    {
      "description": "Item 1",
      "priceCents": 1990,
      "quantity": 1
    }
  ]
}
```

### Listar pedidos (filtros)
**GET** `/orders?number=ORD-2001&status=CONFIRMED&startDate=2026-01-01&endDate=2026-12-31`

Filtros suportados:
- `number`
- `status`
- `startDate` (usa `createdAt`)
- `endDate` (usa `createdAt`)

### Editar pedido
**PATCH** `/orders/:id`

### Excluir pedido (soft delete)
**DELETE** `/orders/:id`

## Exemplos de curl

Login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Listar pedidos:

```bash
curl http://localhost:3000/orders \
  -H "Authorization: Bearer <token>"
```

Criar pedido:

```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"number":"ORD-2001","estimatedDeliveryDate":"2026-02-10T12:00:00.000Z","customerName":"Cliente X","customerDocument":"123.456.789-00","deliveryAddress":{"street":"Rua A","number":"100","district":"Centro","city":"Sao Paulo","state":"SP","zipCode":"01000-000"},"items":[{"description":"Item 1","priceCents":1990,"quantity":1}]}'
```

## Estrutura

- `src/auth`: autenticacao JWT
- `src/orders`: pedidos (controller/service/repository)
- `src/prisma`: PrismaModule + PrismaService
- `prisma/schema.prisma`: modelagem + enums
- `prisma/seed.ts`: seed
- `docker-compose.yml`: Postgres 16
