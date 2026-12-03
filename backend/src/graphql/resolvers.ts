import { authResolvers } from '../modules/auth.js'
import { categoryResolvers } from '../modules/categories.js'
import { transactionResolvers } from '../modules/transactions.js'
import { DateTimeScalar } from './scalars.js'

export const resolvers = {
  DateTime: DateTimeScalar,
  Query: {
    ...authResolvers.Query,
    ...categoryResolvers.Query,
    ...transactionResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...categoryResolvers.Mutation,
    ...transactionResolvers.Mutation,
  },
  Category: categoryResolvers.Category,
  Transaction: transactionResolvers.Transaction,
}
