import { z } from 'zod'
import { requireUser, type GraphQLContext } from '../graphql/context.js'
import { badInput, conflict, unauthenticated, validate } from '../graphql/errors.js'
import { comparePassword, hashPassword, signToken } from '../lib/auth.js'
import { prisma } from '../lib/prisma.js'

const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo.'),
  email: z.email('E-mail inválido.').trim().toLowerCase(),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.'),
})

const signInSchema = z.object({
  email: z.email('E-mail inválido.').trim().toLowerCase(),
  password: z.string().min(1, 'Informe sua senha.'),
})

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo.'),
})

export const authResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const user = await prisma.user.findUnique({ where: { id: userId } })
      if (!user) throw unauthenticated()
      return user
    },
  },
  Mutation: {
    signUp: async (_: unknown, args: { input: unknown }) => {
      const { name, email, password } = validate(signUpSchema, args.input)

      const existing = await prisma.user.findUnique({ where: { email } })
      if (existing) throw conflict('Já existe uma conta com este e-mail.')

      const user = await prisma.user.create({
        data: { name, email, passwordHash: await hashPassword(password) },
      })
      return { token: signToken(user.id), user }
    },

    signIn: async (_: unknown, args: { input: unknown }) => {
      const { email, password } = validate(signInSchema, args.input)

      const user = await prisma.user.findUnique({ where: { email } })
      const valid = user ? await comparePassword(password, user.passwordHash) : false
      if (!user || !valid) throw badInput('E-mail ou senha inválidos.')

      return { token: signToken(user.id), user }
    },

    updateProfile: async (_: unknown, args: { input: unknown }, ctx: GraphQLContext) => {
      const userId = requireUser(ctx)
      const { name } = validate(updateProfileSchema, args.input)
      return prisma.user.update({ where: { id: userId }, data: { name } })
    },
  },
}
