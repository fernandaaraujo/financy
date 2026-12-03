import { GraphQLError } from 'graphql'
import type { z } from 'zod'

export function unauthenticated() {
  return new GraphQLError('Você precisa estar autenticado.', {
    extensions: { code: 'UNAUTHENTICATED' },
  })
}

export function notFound(entity: string) {
  return new GraphQLError(`${entity} não encontrada.`, {
    extensions: { code: 'NOT_FOUND' },
  })
}

export function badInput(message: string, details?: unknown) {
  return new GraphQLError(message, {
    extensions: { code: 'BAD_USER_INPUT', details },
  })
}

export function conflict(message: string) {
  return new GraphQLError(message, {
    extensions: { code: 'CONFLICT' },
  })
}

/** Scans `data` with a zod schema, turning validation errors into a BAD_USER_INPUT GraphQL error. */
export function validate<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data)
  if (!result.success) {
    const first = result.error.issues[0]
    throw badInput(first?.message ?? 'Dados inválidos.', result.error.issues)
  }
  return result.data
}
