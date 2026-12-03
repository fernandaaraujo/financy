# Financy — Front-end

SPA em React para gerenciar transações e categorias, consumindo a API GraphQL do `backend`.

## Stack

- **React 19** + **TypeScript** + **Vite** (sem framework)
- **GraphQL** com **Apollo Client 4**
- **Tailwind CSS 4**, Radix Dialog, lucide-react
- React Router, React Hook Form + Zod, Sonner (toasts)

## Variáveis de ambiente

Copie `.env.example` para `.env`:

| Variável | Descrição |
|---|---|
| `VITE_BACKEND_URL` | URL do endpoint GraphQL, ex: `http://localhost:4000/graphql` |

## Rodando

```bash
cp .env.example .env
pnpm install
pnpm dev            # http://localhost:5173
```

A API precisa estar rodando (veja `../backend`).

## Páginas

| Rota | Página |
|---|---|
| `/` | **Login** (deslogado) ou **Dashboard** (logado) |
| `/cadastro` | Criar conta |
| `/transacoes` | Lista com busca, filtros (tipo, categoria, período) e paginação |
| `/categorias` | Cards das categorias com totais |
| `/perfil` | Editar nome e sair da conta |

Modais (Dialog): **Nova/Editar transação** e **Nova/Editar categoria**.

O token JWT fica no `localStorage` quando "Lembrar-me" está marcado (senão, só enquanto a aba estiver aberta).
Se a API responder `UNAUTHENTICATED`, a sessão é encerrada automaticamente.
