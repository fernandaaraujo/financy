import type { Category } from '../generated/prisma/client.js'
import { z } from 'zod'
import { requireUser, type GraphQLContext } from '../graphql/context.js'
import { conflict, notFound, validate } from '../graphql/errors.js'
import { prisma } from '../lib/prisma.js'
import { CATEGORY_COLORS, CATEGORY_ICONS } from './catalog.js'

const categorySchema = z.object({
  title: z.string().trim().min(1, 'Informe o título da categoria.').max(40, 'Título muito longo.'),
  description: z
    .string()
    .trim()
    .max(120, 'Descrição muito longa.')
    .nullish()
    .transform((value) => (value ? value : null)),
  icon: z.enum(CATEGORY_ICONS, 'Ícone inválido.'),
  color: z.enum(CATEGORY_COLORS, 'Cor inválida.'),
})

/** Category enriched with combines, so field resolvers don't need extra queries. */
type CategoryWithStats = Category & { transactionsCount?: number; totalAmountInCents?: number }

async function statsByCategory(userId: string) {
  const groups = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: { userId, categoryId: { not: null } },
    _count: { _all: true },
    _sum: { amountInCents: true },
  })
  return new Map(
    groups.map((g) => [g.categoryId as string, { count: g._count._all, sum: g._sum.amountInCents ?? 0 }])
  )
}

export async function findOwnedCategory(id: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw notFound('Categoria')
  return category
}

async function ensureUniqueTitle(userId: string, title: string, ignoreId?: string) {
  const existing = await prisma.category.findFirst({
    where: { userId, title, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
  })
  if (existing) throw conflict('Você já tem uma categoria com este título.')
}

export const categoryResolvers = {
  Query: {
    categories: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const [categories, stats] = await Promise.all([
        prisma.category.findMany({ where: { userId }, orderBy: { title: 'asc' } }),
        statsByCategory(userId),
      ])
      return categories.map((c) => ({
        ...c,
        transactionsCount: stats.get(c.id)?.count ?? 0,
        totalAmountInCents: stats.get(c.id)?.sum ?? 0,
      }))
    },

    category: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      return findOwnedCategory(args.id, userId)
    },

    categoriesStats: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const [totalCategories, totalTransactions, stats] = await Promise.all([
        prisma.category.count({ where: { userId } }),
        prisma.transaction.count({ where: { userId } }),
        statsByCategory(userId),
      ])

      let mostUsedId: string | null = null
      let mostUsedCount = 0
      for (const [id, { count }] of stats) {
        if (count > mostUsedCount) {
          mostUsedId = id
          mostUsedCount = count
        }
      }

      const mostUsedCategory = mostUsedId
        ? await prisma.category.findFirst({ where: { id: mostUsedId, userId } })
        : null

      return { totalCategories, totalTransactions, mostUsedCategory }
    },
  },

  Mutation: {
    createCategory: async (_: unknown, args: { input: unknown }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const data = validate(categorySchema, args.input)
      await ensureUniqueTitle(userId, data.title)
      return prisma.category.create({ data: { ...data, userId } })
    },

    updateCategory: async (_: unknown, args: { id: string; input: unknown }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      await findOwnedCategory(args.id, userId)
      const data = validate(categorySchema, args.input)
      await ensureUniqueTitle(userId, data.title, args.id)
      return prisma.category.update({ where: { id: args.id }, data })
    },

    deleteCategory: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      await findOwnedCategory(args.id, userId)
      // Transactions keep existing and become "sem categoria" (onDelete: SetNull).
      await prisma.category.delete({ where: { id: args.id } })
      return true
    },
  },

  Category: {
    transactionsCount: async (parent: CategoryWithStats) => {
      if (parent.transactionsCount !== undefined) return parent.transactionsCount
      return prisma.transaction.count({ where: { categoryId: parent.id } })
    },
    totalAmountInCents: async (parent: CategoryWithStats) => {
      if (parent.totalAmountInCents !== undefined) return parent.totalAmountInCents
      const result = await prisma.transaction.aggregate({
        where: { categoryId: parent.id },
        _sum: { amountInCents: true },
      })
      return result._sum.amountInCents ?? 0
    },
  },
}
