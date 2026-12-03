# Financy — Back-end

API GraphQL para organização de finanças: cadastro/login, transações e categorias.
Cada usuário só vê e gerencia os próprios dados.

## Stack

- **TypeScript** + Node.js
- **GraphQL** com Apollo Server 5 (Express 5, CORS habilitado)
- **Prisma 7** + **SQLite** (driver adapter `better-sqlite3`)
- Autenticação **JWT** (`Authorization: Bearer <token>`) e senhas com **bcrypt**
- Validação com **Zod**
- Testes de integração com **Vitest**

## Variáveis de ambiente

Copie `.env.example` para `.env`:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `JWT_SECRET` | sim | Segredo usado para assinar os tokens |
| `DATABASE_URL` | sim | Caminho do SQLite, ex: `file:./dev.db` |
| `PORT` | não | Porta da API (padrão `4000`) |
| `CORS_ORIGIN` | não | Origens permitidas, separadas por vírgula (padrão: todas) |

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Sobe a API em modo watch (`http://localhost:4000/graphql`) |
| `pnpm db:migrate` | Aplica as migrations e cria o banco (`prisma migrate dev`) |
| `pnpm db:seed` | Cria a conta de exemplo `conta@teste.com` / `12345678` com dados |
| `pnpm db:studio` | Abre o Prisma Studio |
| `pnpm test` | Roda os testes de integração (usa um `test.db` temporário) |
| `pnpm typecheck` / `pnpm build` / `pnpm start` | Typecheck, build e execução em produção |

## Rodando

```bash
cp .env.example .env
pnpm install        # roda "prisma generate" no postinstall
pnpm db:migrate
pnpm db:seed        # opcional
pnpm dev
```

Abra `http://localhost:4000/graphql` para usar o Apollo Sandbox.

## API (resumo do schema)

**Queries** (todas exigem token, exceto as de auth)

- `me` — usuário logado
- `summary(month, year)` — saldo total, receitas e despesas do mês (padrão: mês atual)
- `categories` — categorias do usuário com `transactionsCount` e `totalAmountInCents`
- `category(id)`, `categoriesStats` — totais e categoria mais utilizada
- `transactions(filter, page, perPage)` — lista paginada; filtros `search`, `type`, `categoryId`, `month`, `year`
- `transaction(id)`

**Mutations**

- `signUp(input)`, `signIn(input)` → `{ token, user }`
- `updateProfile(input)`
- `createCategory` / `updateCategory` / `deleteCategory`
- `createTransaction` / `updateTransaction` / `deleteTransaction`

Decisões:

- Valores em **centavos** (`amountInCents`, inteiro) para evitar erros de ponto flutuante; o sentido vem de `type` (`INCOME`/`EXPENSE`).
- Datas são salvas como o dia escolhido às 00:00 UTC (a entrada aceita `YYYY-MM-DD`).
- Ao excluir uma categoria, as transações dela são mantidas e ficam **sem categoria**.
- Acessar/alterar um recurso de outro usuário retorna `NOT_FOUND` (sem vazar que ele existe).
- Erros seguem `extensions.code`: `UNAUTHENTICATED`, `BAD_USER_INPUT`, `NOT_FOUND`, `CONFLICT`.
