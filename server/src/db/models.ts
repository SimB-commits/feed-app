import { prisma } from './client'
export async function ensureShop(domain: string) {
  const existing = await prisma.shop.findUnique({ where: { domain } })
  return existing ?? prisma.shop.create({ data: { domain } })
}
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Seed noop')
}