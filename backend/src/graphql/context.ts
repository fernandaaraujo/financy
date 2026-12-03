import { getTokenFromHeader, verifyToken } from '../lib/auth.js'
import { unauthenticated } from './errors.js'

export type GraphQLContext = {
  userId: string | null
}

export function buildContext(authorization: string | undefined): GraphQLContext {
  const token = getTokenFromHeader(authorization)
  return { userId: token ? verifyToken(token) : null }
}

export function requireUser(ctx: GraphQLContext): string {
  if (!ctx.userId) throw unauthenticated()
  return ctx.userId
}
