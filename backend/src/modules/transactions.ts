import type { Prisma, Transaction } from '../generated/prisma/client.js'
import { z } from 'zod'
import { requireUser, type GraphQLContext } from '../graphql/context.js'
import { notFound, validate } from '../graphql/errors.js'
import { prisma } from '../lib/prisma.js'
import { TRANSACTION_TYPES } from './catalog.js'
import { findOwnedCategory } from './categories.js'

const MAX_PER_PAGE = 100

const transactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição.').max(120, 'Descrição muito longa.'),
  amountInCents: z
    .number()
    .int('Valor inválido.')
    .positive('O valor deve ser maior que zero.')
    .max(100_000_000_00, 'Valor muito alto.'),
  type: z.enum(TRANSACTION_TYPES),
  date: z.date('Data inválida.'),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
})

const filterSchema = z
  .object({
    search: z.string().trim().nullish(),
    type: z.enum(TRANSACTION_TYPES).nullish(),
    categoryId: z.string().nullish(),
    month: z.number().int().min(1).max(12).nullish(),
    year: z.number().int().min(1970).max(9999).nullish(),
  })
  .nullish()

/** Let's start instant of the month and of the next month, in UTC. */
export function monthRange(month: number, year: number) {
  return {
    gte: new Date(Date.UTC(year, month - 1, 1)),
    lt: new Date(Date.UTC(year, month, 1)),
  }
}

async function findOwnedTransaction(id: string, userId: string) {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } })
  if (!transaction) throw notFound('Transação')
  return transaction
}

export const transactionResolvers = {
  Query: {
    transactions: async (
      _: unknown,
      args: { filter?: unknown; page?: number | null; perPage?: number | null },
      ctx: GraphQLContext
    ) => {
      const userId = requireUser(ctx)
      const filter = validate(filterSchema, args.filter)
      const page = Math.max(1, args.page ?? 1)
      const perPage = Math.min(MAX_PER_PAGE, Math.max(1, args.perPage ?? 10))

      const where: Prisma.TransactionWhereInput = { userId }
      if (filter?.search) where.description = { contains: filter.search }
      if (filter?.type) where.type = filter.type
      if (filter?.categoryId) where.categoryId = filter.categoryId
      if (filter?.month && filter?.year) where.date = monthRange(filter.month, filter.year)
      else if (filter?.year) where.date = { gte: new Date(Date.UTC(filter.year, 0, 1)), lt: new Date(Date.UTC(filter.year + 1, 0, 1)) }

      const [items, total] = await Promise.all([
        prisma.transaction.findMany({
          where,
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
          skip: (page - 1) * perPage,
          take: perPage,
        }),
        prisma.transaction.count({ where }),
      ])

      return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) }
    },

    transaction: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      return findOwnedTransaction(args.id, userId)
    },

    summary: async (_: unknown, args: { month?: number | null; year?: number | null }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const now = new Date()
      const month = args.month ?? now.getUTCMonth() + 1
      const year = args.year ?? now.getUTCFullYear()

      const [allTime, thisMonth] = await Promise.all([
        prisma.transaction.groupBy({ by: ['type'], where: { userId }, _sum: { amountInCents: true } }),
        prisma.transaction.groupBy({
          by: ['type'],
          where: { userId, date: monthRange(month, year) },
          _sum: { amountInCents: true },
        }),
      ])

      const sumOf = (rows: typeof allTime, type: string) =>
        rows.find((r) => r.type === type)?._sum.amountInCents ?? 0

      return {
        balanceInCents: sumOf(allTime, 'INCOME') - sumOf(allTime, 'EXPENSE'),
        monthIncomeInCents: sumOf(thisMonth, 'INCOME'),
        monthExpenseInCents: sumOf(thisMonth, 'EXPENSE'),
      }
    },
  },

  Mutation: {
    createTransaction: async (_: unknown, args: { input: unknown }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const data = validate(transactionSchema, args.input)
      await findOwnedCategory(data.categoryId, userId)
      return prisma.transaction.create({ data: { ...data, userId } })
    },

    updateTransaction: async (_: unknown, args: { id: string; input: unknown }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      await findOwnedTransaction(args.id, userId)
      const data = validate(transactionSchema, args.input)
      await findOwnedCategory(data.categoryId, userId)
      return prisma.transaction.update({ where: { id: args.id }, data })
    },

    deleteTransaction: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      await findOwnedTransaction(args.id, userId)
      await prisma.transaction.delete({ where: { id: args.id } })
      return true
    },
  },

  Transaction: {
    category: (parent: Transaction) =>
      parent.categoryId ? prisma.category.findUnique({ where: { id: parent.categoryId } }) : null,
  },
}
