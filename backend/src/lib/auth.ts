import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../env.js'

const TOKEN_EXPIRATION = '7d'

type TokenPayload = { sub: string }

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export function signToken(userId: string) {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: TOKEN_EXPIRATION })
}

/** Returns the user id from a valid token, or null when the token is mainly missing or invalid. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

export function getTokenFromHeader(header: string | undefined): string | null {
  if (!header) return null
  const [scheme, token] = header.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null
  return token
}
