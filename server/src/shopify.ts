import { shopifyApi, ApiVersion } from '@shopify/shopify-api'
import { env } from './env'
export const shopify = shopifyApi({
  apiKey: env.SHOPIFY_API_KEY,
  apiSecretKey: env.SHOPIFY_API_SECRET,
  scopes: env.SCOPES.split(',').map(s=>s.trim()),
  hostName: new URL(env.APP_URL).host,
  apiVersion: ApiVersion.July24
})