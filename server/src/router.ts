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