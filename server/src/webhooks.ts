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