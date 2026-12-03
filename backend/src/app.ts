import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import { buildContext, type GraphQLContext } from './graphql/context.js'
import { resolvers } from './graphql/resolvers.js'
import { typeDefs } from './graphql/type-defs.js'

export function createApolloServer() {
  return new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    introspection: true,
  })
}

/** Builds the Express app with CORS and the GraphQL endpoint at /graphql. */
export async function createApp(corsOrigin?: string) {
  const apollo = createApolloServer()
  await apollo.start()

  const app = express()

  app.use(
    cors({
      origin: corsOrigin ? corsOrigin.split(',').map((o) => o.trim()) : true,
    })
  )

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(apollo, {
      context: async ({ req }) => buildContext(req.headers.authorization),
    })
  )

  return { app, apollo }
}
