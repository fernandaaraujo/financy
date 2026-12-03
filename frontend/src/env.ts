import { z } from 'zod'

const envSchema = z.object({
  VITE_BACKEND_URL: z.url('VITE_BACKEND_URL deve ser a URL do endpoint GraphQL, ex: http://localhost:4000/graphql'),
})

export const env = envSchema.parse(import.meta.env)
