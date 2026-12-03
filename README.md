# Financy

Aplicação FullStack de gerenciamento de finanças: transações e categorias por usuário.
Desafio prático da Fase 3 — Pós Tech Developer 360 (Rocketseat).

| Pasta | Conteúdo |
|---|---|
| [`backend`](./backend) | API GraphQL — TypeScript, Apollo Server, Prisma, SQLite, JWT |
| [`frontend`](./frontend) | SPA React + Vite + Apollo Client + Tailwind |

## Como rodar (resumo)

Requisitos: **Node 20.19+ / 22.12+** e **pnpm**.

```bash
# 1. API
cd backend
cp .env.example .env        # ajuste JWT_SECRET
pnpm install                # também gera o Prisma Client
pnpm db:migrate             # cria o banco SQLite (dev.db)
pnpm db:seed                # opcional: dados de exemplo (conta@teste.com / 12345678)
pnpm dev                    # http://localhost:4000/graphql

# 2. Front (em outro terminal)
cd frontend
cp .env.example .env
pnpm install
pnpm dev                    # http://localhost:5173
```

Detalhes em cada README.
