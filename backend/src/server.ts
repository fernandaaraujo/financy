import { createApp } from './app.js'
import { env } from './env.js'
import { prisma } from './lib/prisma.js'

const { app, apollo } = await createApp(env.CORS_ORIGIN)

const server = app.listen(env.PORT, () => {
  console.log(`🚀 Financy API rodando em http://localhost:${env.PORT}/graphql`)
})

async function shutdown() {
  server.close()
  await apollo.stop()
  await prisma.$disconnect()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
