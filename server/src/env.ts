import 'dotenv/config'
import { z } from 'zod'

const Env = z.object({
  PORT: z.string().default('3000'),
  APP_URL: z.string().url(),
  SHOPIFY_API_KEY: z.string(),
  SHOPIFY_API_SECRET: z.string(),
  SCOPES: z.string(),
  SESSION_SECRET: z.string(),
  WEBHOOK_SECRET: z.string(),
  DATABASE_URL: z.string(),
})

export const env = Env.parse(process.env)