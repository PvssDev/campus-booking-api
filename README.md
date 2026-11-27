# CampusBooking API

API REST para gerenciamento de reservas de espaços acadêmicos (salas de estudo, laboratórios e salas de reunião), desenvolvida com Node.js, TypeScript, Express, Prisma ORM, PostgreSQL e Zod.

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## Como rodar o projeto

### Setup automático
```bash
npm run setup
npm run dev
```

### Setup manual
```bash
cp .env.example .env
docker compose up -d --wait
npm install
npm run prisma:generate
npm run prisma:deploy
npm run db:seed
npm run dev
```

A API sobe por padrão em `http://localhost:3002`. Para verificar se está no ar, acesse `GET /health`.

Para restaurar os dados iniciais de teste a qualquer momento:
```bash
npm run db:seed
```

## Endpoints disponíveis

- `GET /health` — Verificação de saúde da aplicação.
- `GET /api/rooms` — Lista salas com filtros opcionais (`buildingId`, `type`, `minCapacity`, `active`, `name`).
- `GET /api/buildings/:buildingId/usage?date=YYYY-MM-DD` — Relatório diário de utilização das salas ativas de um prédio (840 min/dia no fuso `UTC-03`).
- `POST /api/bookings` — Cria uma nova reserva validando horário (`08h–22h`), duração máxima (`2h`) e conflitos de sala e usuário.
- `PATCH /api/bookings/:id` — Atualiza parcialmente uma reserva futura (`roomId`, `startAt`, `endAt`, `purpose`).
- `DELETE /api/bookings/:id` — Cancela (exclui fisicamente) uma reserva que ainda não iniciou.

## Testes

Os exemplos de requisições estão disponíveis em:
- `requests.http` (extensão **REST Client** do VS Code)
- `postman-collection.json` (coleção para importar no **Postman**)
