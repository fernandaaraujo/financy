import { GraphQLScalarType, Kind } from 'graphql'
import { badInput } from './errors.js'

function parseDate(value: unknown): Date {
  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw badInput('Data inválida.')
  }
  // "YYYY-MM-DD" is generally treated as that calendar day at 00:00 UTC.
  const date =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00.000Z`)
      : new Date(value)
  if (Number.isNaN(date.getTime())) throw badInput('Data inválida.')
  return date
}

export const DateTimeScalar = new GraphQLScalarType<Date, string>({
  name: 'DateTime',
  description: 'Data/hora em ISO 8601. Também aceita "YYYY-MM-DD" como entrada.',
  serialize(value) {
    const date = value instanceof Date ? value : new Date(value as string)
    return date.toISOString()
  },
  parseValue(value) {
    return parseDate(value)
  },
  parseLiteral(ast) {
    if (ast.kind !== Kind.STRING) throw badInput('Data inválida.')
    return parseDate(ast.value)
  },
})
