# PROMPTS.md

**Shopify Feed App (Google MVP) – Sekventiella Cursor-prompts**
Kör **i ordning**, en prompt i taget. Varje prompt anger exakt vad som ska göras, vilka filer som ska skapas/ändras, samt hur du **kör** och **testar** steget.

> Tips: Ha terminal 1 för `server` och terminal 2 för `web`. Kopiera/klistra in varje prompt direkt i Cursor.

---

## Prompt 01 — Initiera monorepo + Node/React/Prisma skelett

**Syfte:** Skapa mappstruktur, basfiler och server-skelett.

**Instruktion (klistra in i Cursor):**

```
Skapa ett nytt Git-repo med följande struktur och filer. Skriv exakt dessa filer med exakt innehåll.

.
├── package.json
├── .gitignore
├── .env.example
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── env.ts
│   │   ├── shopify.ts
│   │   ├── router.ts
│   │   ├── webhooks.ts
│   │   ├── cache.ts
│   │   ├── rules.ts
│   │   ├── feeds/
│   │   │   ├── google.ts
│   │   │   └── common.ts
│   │   └── db/
│   │       ├── client.ts
│   │       └── models.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── tsconfig.json
└── web/
    ├── package.json
    ├── index.html
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api.ts
        ├── pages/
        │   ├── Settings.tsx
        │   ├── Feed.tsx
        │   └── Runs.tsx
        └── components/
            └── Layout.tsx

Filer:

package.json (root):
{
  "name": "shopify-feed-app",
  "private": true,
  "workspaces": ["server", "web"]
}

.gitignore:
node_modules
dist
.env
.env.local
*.sqlite*
*.db
.vscode

.env.example:
# Server
PORT=3000
APP_URL=http://localhost:3000
SHOPIFY_API_KEY=replace_me
SHOPIFY_API_SECRET=replace_me
SCOPES=read_products,read_inventory
SESSION_SECRET=dev_secret
WEBHOOK_SECRET=replace_me
DATABASE_URL=file:../dev.sqlite

# Web
VITE_SHOPIFY_API_KEY=replace_me

server/package.json:
{
  "name": "feed-app-server",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "prisma:dev": "prisma migrate dev",
    "prisma:deploy": "prisma migrate deploy",
    "prisma:studio": "prisma studio",
    "seed": "tsx src/db/models.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.18.0",
    "@shopify/shopify-api": "^11.0.0",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "helmet": "^7.1.0",
    "morgan": "^1.10.0",
    "nanoid": "^5.0.7",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "prisma": "^5.18.0",
    "tsx": "^4.19.0",
    "typescript": "^5.5.4"
  }
}

server/tsconfig.json:
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "Bundler",
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true
  }
}

server/prisma/schema.prisma:
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Shop {
  id           String   @id @default(cuid())
  domain       String   @unique
  accessToken  String?
  installedAt  DateTime @default(now())
  uninstalledAt DateTime?
  timezone     String?
  config       AppConfig?
  sessions     Session[]
  products     ProductCache[]
  variants     VariantCache[]
  runs         FeedRun[]
}

model Session {
  id          String   @id            // shopify session id
  shopId      String
  shop        Shop     @relation(fields: [shopId], references: [id], onDelete: Cascade)
  state       String
  isOnline    Boolean
  scope       String?
  accessToken String?
  expiresAt   DateTime?
  @@index([shopId])
}

model WebhookDelivery {
  id         String   @id @default(cuid())
  shopId     String
  topic      String
  deliveryId String   @unique
  processed  Boolean  @default(false)
  createdAt  DateTime @default(now())
  @@index([shopId, topic, createdAt])
}

model AppConfig {
  id              String  @id @default(cuid())
  shopId          String  @unique
  shop            Shop    @relation(fields: [shopId], references: [id], onDelete: Cascade)
  locationId      String?
  excludeOOS      Boolean @default(true)
  rulesJson       Json?
  updatedAt       DateTime @updatedAt
}

model ProductCache {
  id        String   @id @default(cuid())
  shopId    String
  productId String
  title     String
  handle    String
  vendor    String?
  tags      String?
  image     String?
  updatedAt DateTime @updatedAt
  @@unique([shopId, productId])
  @@index([shopId, handle])
}

model VariantCache {
  id              String   @id @default(cuid())
  shopId          String
  productId       String
  variantId       String
  sku             String?
  barcode         String?
  price           Decimal? @db.Decimal(10,2)
  compareAtPrice  Decimal? @db.Decimal(10,2)
  inventoryItemId String?
  inventoryQty    Int?
  image           String?
  updatedAt       DateTime @updatedAt
  @@unique([shopId, variantId])
  @@index([shopId, productId])
}

model FeedRun {
  id         String   @id @default(cuid())
  shopId     String
  channel    String
  rows       Int
  excluded   Int
  warnings   Int
  url        String
  createdAt  DateTime @default(now())
  @@index([shopId, channel, createdAt])
}

server/src/env.ts:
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

server/src/db/client.ts:
import { PrismaClient } from '@prisma/client'
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }
export const prisma = globalForPrisma.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

server/src/db/models.ts:
import { prisma } from './client'
export async function ensureShop(domain: string) {
  const existing = await prisma.shop.findUnique({ where: { domain } })
  return existing ?? prisma.shop.create({ data: { domain } })
}
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Seed noop')
}

server/src/shopify.ts:
import { shopifyApi, ApiVersion } from '@shopify/shopify-api'
import { env } from './env'
export const shopify = shopifyApi({
  apiKey: env.SHOPIFY_API_KEY,
  apiSecretKey: env.SHOPIFY_API_SECRET,
  scopes: env.SCOPES.split(',').map(s=>s.trim()),
  hostName: new URL(env.APP_URL).host,
  apiVersion: ApiVersion.July24
})

server/src/webhooks.ts:
import type { Request, Response } from 'express'
import { prisma } from './db/client'
export async function handleWebhook(topic: string, req: Request, res: Response) {
  const deliveryId = req.get('X-Shopify-Webhook-Id')!
  const shopDomain = req.get('X-Shopify-Shop-Domain')!
  try {
    const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
    if (!shop) return res.sendStatus(200)
    await prisma.webhookDelivery.create({
      data: { shopId: shop.id, topic, deliveryId }
    })
  } catch (e:any) {
    return res.sendStatus(200)
  }
  return res.sendStatus(200)
}

server/src/cache.ts:
export type CachedItem = {
  productId: string
  variantId: string
  title: string
  handle: string
  vendor?: string
  sku?: string
  barcode?: string
  price?: number
  compareAtPrice?: number
  inventoryQty?: number
  image?: string
  tags?: string
}
export const mem = { lastFeedAt: 0 }

server/src/rules.ts:
export type RuleResult = { exclude: boolean; labels: Record<string,string> }
export function applyRules(item: { inventoryQty?: number; tags?: string }): RuleResult {
  const excludeOOS = item.inventoryQty !== undefined && item.inventoryQty <= 0
  const hasSaleTag = (item.tags ?? '').toLowerCase().includes('rea') || false
  const labels: Record<string,string> = {}
  if (hasSaleTag) labels['custom_label_0'] = 'Rea'
  return { exclude: excludeOOS, labels }
}

server/src/feeds/common.ts:
export function priceSEK(n?: number) {
  if (n == null) return ''
  return `${n.toFixed(2)} SEK`
}
export function availability(qty?: number) {
  return qty && qty > 0 ? 'in stock' : 'out of stock'
}

server/src/feeds/google.ts:
import { prisma } from '../db/client'
import { applyRules } from '../rules'
import { priceSEK, availability } from './common'

export async function buildGoogleTSV(shopId: string, shopDomain: string) {
  const vars = await prisma.variantCache.findMany({ where: { shopId }, include: { } })
  const header = [
    'id','title','description','link','image_link','availability','price','brand','gtin','mpn','condition','custom_label_0'
  ].join('\t')
  const rows: string[] = [header]
  let excluded = 0, warnings = 0
  for (const v of vars) {
    const product = await prisma.productCache.findFirst({ where: { shopId, productId: v.productId } })
    if (!product) { excluded++; continue }
    const res = applyRules({ inventoryQty: v.inventoryQty ?? 0, tags: product.tags ?? '' })
    if (res.exclude) { excluded++; continue }
    const id = v.variantId
    const title = product.title
    const description = ''
    const link = `https://${shopDomain}/products/${product.handle}`
    const image_link = v.image || product.image || ''
    const avail = availability(v.inventoryQty ?? 0)
    const price = priceSEK(Number(v.price ?? 0))
    const brand = product.vendor ?? ''
    const gtin = v.barcode ?? ''
    const mpn = v.sku ?? ''
    const condition = 'new'
    const custom_label_0 = res.labels['custom_label_0'] ?? ''
    rows.push([id,title,description,link,image_link,avail,price,brand,gtin,mpn,condition,custom_label_0].join('\t'))
    if (!brand || !gtin) warnings++
  }
  return { tsv: rows.join('\n'), excluded, warnings, count: rows.length - 1 }
}

server/src/router.ts:
import { Router } from 'express'
import { prisma } from './db/client'
import { buildGoogleTSV } from './feeds/google'
import { env } from './env'
import { mem } from './cache'
export const api = Router()

api.get('/health', (_req,res)=> res.json({ ok:true }))

api.post('/auth/install', async (req,res)=>{
  const { shop } = req.query as { shop?: string }
  if (!shop) return res.status(400).json({ error: 'missing shop' })
  const existing = await prisma.shop.upsert({
    where: { domain: shop },
    update: {},
    create: { domain: shop }
  })
  res.json({ ok:true, shop: existing.domain })
})

api.get('/feed/google.tsv', async (req,res)=>{
  const shopDomain = req.query.shop as string
  if (!shopDomain) return res.status(400).send('missing shop')
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (!shop) return res.status(404).send('shop not installed')
  const { tsv } = await buildGoogleTSV(shop.id, shopDomain)
  res.setHeader('Content-Type','text/tab-separated-values; charset=utf-8')
  res.send(tsv)
})

api.post('/feed/generate', async (req,res)=>{
  const shopDomain = req.query.shop as string
  const channel = (req.query.channel as string) || 'google'
  if (!shopDomain) return res.status(400).json({ error: 'missing shop' })
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (!shop) return res.status(404).json({ error: 'shop not installed' })
  const now = Date.now()
  if (now - mem.lastFeedAt < 5*60*1000) return res.status(429).json({ error: 'throttled' })
  if (channel !== 'google') return res.status(400).json({ error: 'channel not supported' })
  const { tsv, excluded, warnings, count } = await buildGoogleTSV(shop.id, shopDomain)
  const url = `${env.APP_URL}/api/feed/google.tsv?shop=${shopDomain}`
  await prisma.feedRun.create({ data: { shopId: shop.id, channel, rows: count, excluded, warnings, url } })
  mem.lastFeedAt = now
  res.json({ ok:true, rows: count, excluded, warnings, url })
})

api.get('/runs', async (req,res)=>{
  const shopDomain = req.query.shop as string
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (!shop) return res.json({ runs: [] })
  const runs = await prisma.feedRun.findMany({ where: { shopId: shop.id }, orderBy: { createdAt: 'desc' }, take: 20 })
  res.json({ runs })
})

server/src/index.ts:
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { env } from './env'
import { api } from './router'

const app = express()
app.use(helmet())
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use(morgan('dev'))
app.use('/api', api)

app.listen(Number(env.PORT), ()=> {
  console.log(`server on http://localhost:${env.PORT}`)
})
```

**Kör & testa:**

* `npm i -g pnpm` (om behövs), sedan `pnpm -w i`
* I `server/`: `pnpm prisma:dev` → skapar SQLite + migration
* `pnpm dev` → ska visa `server on http://localhost:3000`
* Test:

  * `curl "http://localhost:3000/api/auth/install?shop=demo.myshopify.com"`
  * `curl "http://localhost:3000/api/runs?shop=demo.myshopify.com"`

---

## Prompt 02 — Seed av cache (dummy-data för tidig test)

**Syfte:** Fyll DB med testdata, generera första feeden.

**Instruktion:**

```
Uppdatera server/src/router.ts: lägg till (översta importen räcker i filen):

import { randomUUID } from 'crypto'
import { prisma } from './db/client'

Lägg till route:
api.post('/dev/seed', async (req,res)=>{
  const shopDomain = (req.query.shop as string) || 'demo.myshopify.com'
  const shop = await prisma.shop.upsert({ where:{ domain: shopDomain }, update:{}, create:{ domain: shopDomain } })
  // products
  const p1 = await prisma.productCache.upsert({
    where: { shopId_productId: { shopId: shop.id, productId: 'p1' } },
    update: { title: 'Skida X', handle: 'skida-x', vendor: 'BrandA', tags: 'rea,skidor', image: 'https://picsum.photos/seed/a/600/600' },
    create: { shopId: shop.id, productId: 'p1', title: 'Skida X', handle: 'skida-x', vendor: 'BrandA', tags: 'rea,skidor', image: 'https://picsum.photos/seed/a/600/600' }
  })
  await prisma.variantCache.upsert({
    where: { shopId_variantId: { shopId: shop.id, variantId: 'v1' } },
    update: { price: 199.00, compareAtPrice: 249.00, sku: 'SKU-X-175', barcode: '1234567890123', inventoryQty: 5, productId: p1.productId, image: 'https://picsum.photos/seed/a1/600/600' },
    create: { shopId: shop.id, variantId: 'v1', productId: p1.productId, price: 199.00, compareAtPrice: 249.00, sku: 'SKU-X-175', barcode: '1234567890123', inventoryQty: 5, image: 'https://picsum.photos/seed/a1/600/600' }
  })
  await prisma.variantCache.upsert({
    where: { shopId_variantId: { shopId: shop.id, variantId: 'v2' } },
    update: { price: 199.00, compareAtPrice: 0.00, sku: 'SKU-X-182', barcode: '', inventoryQty: 0, productId: p1.productId, image: 'https://picsum.photos/seed/a2/600/600' },
    create: { shopId: shop.id, variantId: 'v2', productId: p1.productId, price: 199.00, compareAtPrice: 0.00, sku: 'SKU-X-182', barcode: '', inventoryQty: 0, image: 'https://picsum.photos/seed/a2/600/600' }
  })

  const p2 = await prisma.productCache.upsert({
    where: { shopId_productId: { shopId: shop.id, productId: 'p2' } },
    update: { title: 'Goggle Y', handle: 'goggle-y', vendor: 'BrandB', tags: 'goggles', image: 'https://picsum.photos/seed/b/600/600' },
    create: { shopId: shop.id, productId: 'p2', title: 'Goggle Y', handle: 'goggle-y', vendor: 'BrandB', tags: 'goggles', image: 'https://picsum.photos/seed/b/600/600' }
  })
  await prisma.variantCache.upsert({
    where: { shopId_variantId: { shopId: shop.id, variantId: 'v3' } },
    update: { price: 999.00, sku: 'SKU-GY', barcode: '9876543210987', inventoryQty: 10, productId: p2.productId, image: 'https://picsum.photos/seed/b1/600/600' },
    create: { shopId: shop.id, variantId: 'v3', productId: p2.productId, price: 999.00, sku: 'SKU-GY', barcode: '9876543210987', inventoryQty: 10, image: 'https://picsum.photos/seed/b1/600/600' }
  })

  const p3 = await prisma.productCache.upsert({
    where: { shopId_productId: { shopId: shop.id, productId: 'p3' } },
    update: { title: 'Hjälm Z', handle: 'hjalm-z', vendor: 'BrandC', tags: 'helmets', image: 'https://picsum.photos/seed/c/600/600' },
    create: { shopId: shop.id, productId: 'p3', title: 'Hjälm Z', handle: 'hjalm-z', vendor: 'BrandC', tags: 'helmets', image: 'https://picsum.photos/seed/c/600/600' }
  })
  await prisma.variantCache.upsert({
    where: { shopId_variantId: { shopId: shop.id, variantId: 'v4' } },
    update: { price: 1499.00, sku: 'SKU-HZ', barcode: '', inventoryQty: 2, productId: p3.productId, image: 'https://picsum.photos/seed/c1/600/600' },
    create: { shopId: shop.id, variantId: 'v4', productId: p3.productId, price: 1499.00, sku: 'SKU-HZ', barcode: '', inventoryQty: 2, image: 'https://picsum.photos/seed/c1/600/600' }
  })

  res.json({ ok:true })
})

Spara fil. Kör om servern. Test:
curl -X POST "http://localhost:3000/api/dev/seed?shop=demo.myshopify.com"
curl "http://localhost:3000/api/feed/google.tsv?shop=demo.myshopify.com"
curl -X POST "http://localhost:3000/api/feed/generate?shop=demo.myshopify.com"
curl "http://localhost:3000/api/runs?shop=demo.myshopify.com"
```

---

## Prompt 03 — Webhook-endpoints (stubbar) med dedup

**Syfte:** Lägg endpoints och bekräfta deduplicering.

**Instruktion:**

```
I server/src/index.ts lägg till:

import { handleWebhook } from './webhooks'

app.post('/api/webhooks/products/update', (req,res)=> handleWebhook('products/update', req, res))
app.post('/api/webhooks/inventory_levels/update', (req,res)=> handleWebhook('inventory_levels/update', req, res))

Test:
curl -X POST "http://localhost:3000/api/webhooks/products/update" -H "X-Shopify-Webhook-Id: 1" -H "X-Shopify-Shop-Domain: demo.myshopify.com"
curl -X POST "http://localhost:3000/api/webhooks/products/update" -H "X-Shopify-Webhook-Id: 1" -H "X-Shopify-Shop-Domain: demo.myshopify.com"  # andra svarar 200 men dedupas
```

---

## Prompt 04 — Frontend (Vite + Polaris) skelett

**Syfte:** Skapa Polaris-UI med Settings/Feed/Runs.

**Instruktion:**

```
Skapa Vite React + Polaris i web/.

web/package.json:
{
  "name": "feed-app-web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --port 5173",
    "build": "vite build",
    "preview": "vite preview --port 5173"
  },
  "dependencies": {
    "@shopify/app-bridge-react": "^4.1.3",
    "@shopify/polaris": "^12.7.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2"
  },
  "devDependencies": {
    "@types/react": "^18.2.74",
    "@types/react-dom": "^18.2.25",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.4",
    "vite": "^5.4.3"
  }
}

web/tsconfig.json:
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}

web/vite.config.ts:
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }
})

web/index.html:
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Feed App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

web/src/api.ts:
export const API_BASE = 'http://localhost:3000/api'
export async function getJSON(path: string) {
  const r = await fetch(`${API_BASE}${path}`)
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}
export async function postJSON(path: string, body?: any) {
  const r = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  })
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}

web/src/main.tsx:
import '@shopify/polaris/build/esm/styles.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { AppProvider, Frame } from '@shopify/polaris'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppProvider i18n={{}}>
    <Frame>
      <App />
    </Frame>
  </AppProvider>
)

web/src/components/Layout.tsx:
import { Page } from '@shopify/polaris'
import { useLocation } from 'react-router-dom'
export function Layout({ title, children }:{title:string, children:React.ReactNode}) {
  useLocation()
  return <Page title={title}>{children}</Page>
}

web/src/pages/Settings.tsx:
import { Card, Page, TextField, Checkbox, Button, InlineStack } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { getJSON, postJSON } from '../api'

export default function Settings() {
  const [shop, setShop] = useState('demo.myshopify.com')
  const [excludeOOS, setExcludeOOS] = useState(true)
  const [locationId, setLocationId] = useState('')

  useEffect(()=>{ (async ()=>{
    try {
      const { excludeOOS } = await getJSON(`/config?shop=${shop}`)
      setExcludeOOS(!!excludeOOS)
    } catch {}
  })() },[shop])

  return (
    <Page title="Inställningar">
      <Card>
        <InlineStack gap="400" align="start">
          <TextField label="Shop domain" value={shop} onChange={setShop}/>
          <Checkbox label="Exkludera slut i lager" checked={excludeOOS} onChange={setExcludeOOS}/>
          <TextField label="Location ID" value={locationId} onChange={setLocationId}/>
          <Button onClick={async ()=>{
            await postJSON(`/auth/install?shop=${shop}`)
            alert('Shop registrerad (stub).')
          }}>Registrera Shop (stub)</Button>
          <Button onClick={async ()=>{
            await postJSON(`/config?shop=${shop}`, { excludeOOS, locationId })
            alert('Sparat.')
          }}>Spara</Button>
          <Button onClick={async ()=>{
            const r = await postJSON(`/cache/rebuild?shop=${shop}`)
            alert(r.info || 'OK')
          }}>Bygg om cache</Button>
        </InlineStack>
      </Card>
    </Page>
  )
}

web/src/pages/Feed.tsx:
import { Page, Card, Button, Text, DataTable } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { API_BASE, postJSON } from '../api'

export default function Feed() {
  const [shop] = useState('demo.myshopify.com')
  const [rows, setRows] = useState<string[][]>([])
  const [url, setUrl] = useState('')
  const [warnings, setWarnings] = useState(0)

  async function regenerate() {
    try {
      const r = await postJSON(`/feed/generate?shop=${shop}&channel=google`)
      setUrl(r.url); setWarnings(r.warnings)
      const tsv = await fetch(`${API_BASE}/feed/google.tsv?shop=${shop}`).then(r=>r.text())
      const lines = tsv.split('\n').slice(0, 21).map(l=>l.split('\t'))
      setRows(lines)
    } catch (e:any) {
      alert(e?.message || 'Fel vid regenerering (ev. throttled).')
    }
  }
  useEffect(()=>{ (async ()=>{ try { await regenerate() } catch {} })() },[])

  return (
    <Page title="Google Feed">
      <Card>
        <Button onClick={regenerate}>Regenerera feed</Button>
        {url && <Text as="p">URL: {url}</Text>}
        <Text as="p">Warnings: {warnings}</Text>
        {rows.length>0 && <DataTable
          columnContentTypes={rows[0].map(()=> 'text')}
          headings={rows[0]}
          rows={rows.slice(1)}
        />}
      </Card>
    </Page>
  )
}

web/src/pages/Runs.tsx:
import { Page, Card, DataTable } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { getJSON } from '../api'
export default function Runs() {
  const [shop] = useState('demo.myshopify.com')
  const [rows, setRows] = useState<any[][]>([])
  useEffect(()=>{ 
    const t = setInterval(async ()=>{
      const { runs } = await getJSON(`/runs?shop=${shop}`)
      setRows(runs.map((r:any)=> [new Date(r.createdAt).toLocaleString('sv-SE'), r.channel, r.rows, r.excluded, r.warnings, r.url]))
    }, 5000)
    return ()=> clearInterval(t)
  },[])
  return (
    <Page title="Körningar">
      <Card>
        <DataTable
          columnContentTypes={['text','text','numeric','numeric','numeric','text']}
          headings={['Tid','Kanal','Rader','Exkluderade','Varningar','URL']}
          rows={rows}
        />
      </Card>
    </Page>
  )
}

web/src/App.tsx:
import { Tabs } from '@shopify/polaris'
import { useState } from 'react'
import Settings from './pages/Settings'
import Feed from './pages/Feed'
import Runs from './pages/Runs'

export default function App() {
  const [sel, setSel] = useState(0)
  const tabs = [
    { id:'settings', content:'Inställningar', panelID:'p1' },
    { id:'feed', content:'Feed', panelID:'p2' },
    { id:'runs', content:'Körningar', panelID:'p3' },
  ]
  return (
    <div style={{padding:16}}>
      <Tabs tabs={tabs} selected={sel} onSelect={setSel} />
      <div style={{marginTop:16}}>
        {sel===0 && <Settings/>}
        {sel===1 && <Feed/>}
        {sel===2 && <Runs/>}
      </div>
    </div>
  )
}
```

**Kör & testa:**

* I `web/`: `pnpm i` → `pnpm dev` ([http://localhost:5173](http://localhost:5173))
* I UI: **Inställningar** → “Registrera Shop (stub)” → **Spara**
* **Feed**: “Regenerera feed” → ska visa 20 rader + URL
* **Körningar**: ska lista körningen och auto-uppdatera

---

## Prompt 05 — Throttling-test

**Syfte:** Verifiera spärren.

**Instruktion:**

```
Testa:
1) POST /api/feed/generate?shop=demo.myshopify.com
2) Direkt igen → förvänta 429 (throttled).
3) Runs ska bara visa 1 ny rad.
```

---

## Prompt 06 — Koppla “Exclude OOS” i config + rules

**Syfte:** Spara konfig i DB, påverka feed.

**Instruktion:**

```
Uppdatera server/src/rules.ts:

export function applyRules(item: { inventoryQty?: number; tags?: string }, opts?: { excludeOOS?: boolean }) {
  const exclude = (opts?.excludeOOS ?? true)
    ? (item.inventoryQty !== undefined && item.inventoryQty <= 0)
    : false
  const hasSaleTag = (item.tags ?? '').toLowerCase().includes('rea') || false
  const labels: Record<string,string> = {}
  if (hasSaleTag) labels['custom_label_0'] = 'Rea'
  return { exclude, labels }
}

Uppdatera server/src/router.ts – lägg endpoints:

api.get('/config', async (req,res)=>{
  const shopDomain = req.query.shop as string
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (!shop) return res.json({ excludeOOS: true })
  const cfg = await prisma.appConfig.findUnique({ where: { shopId: shop.id } })
  res.json({ excludeOOS: cfg?.excludeOOS ?? true, locationId: cfg?.locationId ?? '' })
})

api.post('/config', async (req,res)=>{
  const shopDomain = req.query.shop as string
  const { excludeOOS, locationId } = req.body as any
  const shop = await prisma.shop.upsert({ where:{ domain: shopDomain }, update:{}, create:{ domain: shopDomain } })
  const cfg = await prisma.appConfig.upsert({
    where: { shopId: shop.id },
    update: { excludeOOS, locationId },
    create: { shopId: shop.id, excludeOOS, locationId }
  })
  res.json({ ok:true, config: cfg })
})

Uppdatera server/src/feeds/google.ts:
const cfg = await prisma.appConfig.findUnique({ where: { shopId } })
const resRule = applyRules({ inventoryQty: v.inventoryQty ?? 0, tags: product.tags ?? '' }, { excludeOOS: cfg?.excludeOOS ?? true })
if (resRule.exclude) { excluded++; continue }
const custom_label_0 = resRule.labels['custom_label_0'] ?? ''

Frontend Settings.tsx laddar/lagrar redan excludeOOS/locationId – testa on/off och regenerera feed.
```

---

## Prompt 07 — Körlogg: auto-refresh och datumformat

**Syfte:** Bättre översikt i UI.

**Instruktion:**

```
I web/src/pages/Runs.tsx är auto-refresh och toLocaleString('sv-SE') redan tillagt.
Verifiera att listan uppdateras var 5s och datum visas svenskt format.
```

---

## Prompt 08 — Publik feed-URL (utan /api-prefix)

**Syfte:** För enkel konsumtion/CDN.

**Instruktion:**

```
I server/src/index.ts före app.listen:

app.get('/feed/google.tsv', (req,res)=>{
  req.url = '/api/feed/google.tsv' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '')
  ;(api as any).handle(req,res)
})

Test:
curl "http://localhost:3000/feed/google.tsv?shop=demo.myshopify.com"
```

---

## Prompt 09 — Webhook: inventory uppdaterar cache

**Syfte:** Reagera på lagerändring.

**Instruktion:**

```
I server/src/webhooks.ts, i handleWebhook:
if (topic === 'inventory_levels/update') {
  const body = req.body as any
  const inventoryItemId = String(body?.inventory_item_id ?? '')
  const available = Number(body?.available ?? 0)
  const shopDomain = req.get('X-Shopify-Shop-Domain')!
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (shop && inventoryItemId) {
    await prisma.variantCache.updateMany({
      where: { shopId: shop.id, inventoryItemId },
      data: { inventoryQty: available }
    })
  }
  return res.sendStatus(200)
}

Test (obs: justera id om du lagt inventoryItemId i seed):
curl -X POST "http://localhost:3000/api/webhooks/inventory_levels/update" \
 -H "Content-Type: application/json" \
 -H "X-Shopify-Webhook-Id: 2" \
 -H "X-Shopify-Shop-Domain: demo.myshopify.com" \
 -d '{"inventory_item_id":"itm1","available":7 }'
```

---

## Prompt 10 — Webhook: products uppdaterar pris/title

**Syfte:** Hålla cache i sync vid produktändring.

**Instruktion:**

```
I server/src/webhooks.ts, före return i slutet:

if (topic === 'products/update') {
  const p = req.body as any
  const shopDomain = req.get('X-Shopify-Shop-Domain')!
  const shop = await prisma.shop.findUnique({ where: { domain: shopDomain } })
  if (shop) {
    await prisma.productCache.upsert({
      where:{ shopId_productId:{shopId:shop.id, productId:String(p.id)}},
      update:{ title:p.title, handle:p.handle, vendor:p.vendor ?? null, image: p?.image?.src ?? null, tags: p.tags ?? null },
      create:{ shopId: shop.id, productId:String(p.id), title:p.title, handle:p.handle, vendor:p.vendor ?? null, image: p?.image?.src ?? null, tags: p.tags ?? null }
    })
    for (const v of p.variants ?? []) {
      const vImage = v?.image_id ? p.images?.find((im:any)=> String(im.id)===String(v.image_id))?.src ?? null : null
      await prisma.variantCache.upsert({
        where:{ shopId_variantId:{ shopId: shop.id, variantId: String(v.id) } },
        update:{ price: v.price ? Number(v.price) : null, compareAtPrice: v.compare_at_price ? Number(v.compare_at_price): null, sku: v.sku ?? null, barcode: v.barcode ?? null, image: vImage, productId: String(p.id), inventoryItemId: String(v.inventory_item_id ?? '') || null },
        create:{ shopId: shop.id, productId:String(p.id), variantId:String(v.id), price: v.price ? Number(v.price) : null, compareAtPrice: v.compare_at_price ? Number(v.compare_at_price): null, sku: v.sku ?? null, barcode: v.barcode ?? null, image: vImage, inventoryItemId: String(v.inventory_item_id ?? '') || null }
      })
    }
  }
  return res.sendStatus(200)
}

Test:
curl -X POST "http://localhost:3000/api/webhooks/products/update" \
 -H "Content-Type: application/json" \
 -H "X-Shopify-Webhook-Id: 3" \
 -H "X-Shopify-Shop-Domain: demo.myshopify.com" \
 -d '{"id":"p1","title":"Skida X Uppdaterad","handle":"skida-x","vendor":"BrandA","tags":"rea,skidor","images":[{"id":"img1","src":"https://picsum.photos/seed/new/600/600"}],"variants":[{"id":"v1","price":"209.00","compare_at_price":"249.00","sku":"SKU-X-175","barcode":"1234567890123","inventory_item_id":"itm1","image_id":"img1"}]}'
```

---

## Prompt 11 — UI: visa warnings i Feed

**Syfte:** Synliggör dataproblem.

**Instruktion:**

```
server/src/feeds/google.ts räknar redan warnings (saknar brand/gtin).
/api/feed/generate returnerar warnings — Feed.tsx visar dem (redan tillagt).
Testa: sätt barcode tom på en variant i seed och regenerera → warnings > 0.
```

---

## Prompt 12 — UI: bättre felhantering

**Syfte:** Snällare UX.

**Instruktion:**

```
web/src/pages/Feed.tsx har try/catch + alert.
Testa throttling (Prompt 05) och verifiera att alert visas.
```

---

## Prompt 13 — Runs: klickbar URL

**Syfte:** Snabb åtkomst till feed.

**Instruktion:**

```
(Valfritt) Byt DataTable till egen rendering med <a>, eller låt vara tills vidare.
```

---

## Prompt 14 — Location-inställning (stub)

**Syfte:** Spara val av location för framtida lagerlogik.

**Instruktion:**

```
Settings.tsx har TextField "Location ID" och /config sparar den (Prompt 06).
Test:
- Ange värde, Spara
- GET /api/config?shop=demo.myshopify.com → ska visa locationId
```

---

## Prompt 15 — Dev-körning (web separat)

**Syfte:** Bekräfta dev-proxy-upplägget.

**Instruktion:**

```
Kör:
- server: pnpm dev
- web: pnpm dev
Testa UI-flöden: Inställningar → Spara, Feed → Regenerera/preview, Körningar → uppdateras.
```

---

## Prompt 16 — Rebuild cache knapp (stub)

**Syfte:** Admin-åtgärd för cache.

**Instruktion:**

```
I server/src/router.ts lägg:
api.post('/cache/rebuild', async (req,res)=>{
  res.json({ ok:true, info:'MVP: ingen live-läsning. Seed används.' })
})

Settings-knappen "Bygg om cache" anropar redan /cache/rebuild. Testa i UI.
```

---

## Prompt 17 — Robust validering (Zod/light)

**Syfte:** Fångar felaktiga inputs.

**Instruktion:**

```
I server/src/router.ts:
- Vid alla endpoints som använder ?shop=, kontrollera att shop matchar /.+\.myshopify\.com$/ annars 400.
- I POST /config: kontrollera att excludeOOS är boolean.

Testa felvägar med curl (felaktig shop, fel typ).
```

---

## Prompt 18 — README + snabbguide

**Syfte:** Dokumentera körning.

**Instruktion:**

```
Skapa README.md i root med:

# Shopify Feed App (Google MVP)
## Dev
pnpm -w i
cd server && pnpm prisma:dev && pnpm dev
cd ../web && pnpm i && pnpm dev

## Endpoints
- Install-stub:  GET /api/auth/install?shop=<domain>
- Seed:          POST /api/dev/seed?shop=<domain>
- Generate:      POST /api/feed/generate?shop=<domain>
- Feed (public): GET /feed/google.tsv?shop=<domain>
- Runs:          GET /api/runs?shop=<domain>

## UI
http://localhost:5173

## Notis
OAuth + riktig Shopify-läsning ersätts i MVP av stub/seed. Webhooks stubbade.
```

---

# Efter MVP – Expansions-prompts (kort)

* **Prompt M1 (Meta CSV):**
  Skapa `server/src/feeds/meta.ts` som genererar CSV (komma-separerad) med kolumner som Google (id,title,description,link,image\_link,availability,price,brand,gtin,mpn,condition).
  Endpoints: `GET /api/feed/meta.csv?shop=...`, `POST /api/feed/generate?channel=meta`.
  UI: ny Tab “Meta” i `Feed.tsx`, egen **Regenerera** + preview 20 rader.

* **Prompt P1 (Prisjakt CSV):**
  Skapa `server/src/feeds/prisjakt.ts` (CSV) med fält: `id,title,price,link,image,brand,ean,availability,condition`.
  Endpoints: `GET /api/feed/prisjakt.csv?shop=...`, `POST /api/feed/generate?channel=prisjakt`.
  Validation-endpoint `GET /api/validate` som listar produkter utan EAN/brand/price; UI-sida `pages/Validate.tsx` som visar listan.

* **Prompt IMG (Bildpipeline):**
  Lägg setting `imageMode: 'none' | 'basic'`.
  `feeds/common.ts`: `getImageUrl(productOrVariant)` → använder original eller “basic” (t.ex. app-endpoint som proxar/adderar badge).
  UI-toggle i Settings, feedarna använder `getImageUrl()`.

---

## Snabbkörning – Checklist

1. Prompt 01 → installera, migrera, starta **server**.
2. Prompt 02 → **seed**, hämta **TSV**, **generate**, **runs**.
3. Prompt 03 → webhooks dedup (simulera curl).
4. Prompt 04 → starta **web**, testa **Inställningar/Feed/Körningar**.
5. Prompt 05–17 → throttling, config→rules, warnings, location, cache-rebuild, validering.
6. Prompt 18 → **README**.


